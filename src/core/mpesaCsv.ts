/**
 * M-Pesa statement CSV import: a CSV parser, column auto-detection and row
 * parsing. Handles Safaricom M-PESA Org Portal exports
 * ("Receipt No.","Completion Time","Details","Transaction Status","Paid In",
 * "Withdrawn","Balance",...,"Other Party Info","A/C No.") as well as simpler
 * till/paybill exports, with the user able to override the mapping.
 */
import { isBusinessDate, toNairobiIso } from './dates';
import { parseKes } from './money';

// ---------------------------------------------------------------------------
// CSV
// ---------------------------------------------------------------------------

function detectDelimiter(firstLine: string): string {
  const count = (c: string) => firstLine.split(c).length - 1;
  if (count(';') > count(',')) return ';';
  if (count('\t') > count(',')) return '\t';
  return ',';
}

/** RFC 4180 CSV: quoted fields, escaped quotes, CRLF/LF, BOM, ; or tab delimiters. */
export function parseCsv(text: string): string[][] {
  const src = text.replace(/^\uFEFF/, '');
  const delimiter = detectDelimiter(src.split(/\r?\n/, 1)[0] ?? '');
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < src.length; i++) {
    const c = src[i]!;
    if (inQuotes) {
      if (c === '"') {
        if (src[i + 1] === '"') {
          field += '"';
          i++;
        } else inQuotes = false;
      } else field += c;
    } else if (c === '"' && field === '') {
      inQuotes = true;
    } else if (c === delimiter) {
      row.push(field);
      field = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && src[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else field += c;
  }
  if (field !== '' || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim() !== ''));
}

// ---------------------------------------------------------------------------
// Column mapping
// ---------------------------------------------------------------------------

export const MPESA_FIELDS = ['receiptNo', 'receivedAt', 'amount', 'payerPhone', 'payerName', 'reference', 'details', 'status'] as const;
export type MpesaField = (typeof MPESA_FIELDS)[number];
export type ColumnMapping = Partial<Record<MpesaField, number>>;
export const REQUIRED_MPESA_FIELDS: MpesaField[] = ['receiptNo', 'receivedAt', 'amount'];

const SYNONYMS: Record<MpesaField, string[]> = {
  receiptNo: ['receipt no', 'receipt number', 'receipt', 'transaction id', 'trans id', 'transid', 'mpesa code', 'mpesa receipt', 'code'],
  receivedAt: ['completion time', 'transaction time', 'trans time', 'transtime', 'date time', 'date', 'time', 'initiation time'],
  amount: ['paid in', 'amount', 'trans amount', 'transamount', 'credit', 'received'],
  payerPhone: ['other party info', 'msisdn', 'phone number', 'phone', 'mobile', 'sender'],
  payerName: ['customer name', 'payer name', 'name', 'first name'],
  reference: ['a c no', 'account no', 'account number', 'acc no', 'account', 'bill ref number', 'billrefnumber', 'bill ref', 'reference'],
  details: ['details', 'description', 'narration'],
  status: ['transaction status', 'status'],
};

const normHeader = (h: string) => h.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

export function guessMapping(headers: readonly string[]): ColumnMapping {
  const normalized = headers.map(normHeader);
  const used = new Set<number>();
  const mapping: ColumnMapping = {};
  for (const pass of ['exact', 'includes'] as const) {
    for (const field of MPESA_FIELDS) {
      if (mapping[field] !== undefined) continue;
      for (const syn of SYNONYMS[field]) {
        const idx = normalized.findIndex(
          (h, i) => !used.has(i) && h !== '' && (pass === 'exact' ? h === syn : h.includes(syn)),
        );
        if (idx >= 0) {
          mapping[field] = idx;
          used.add(idx);
          break;
        }
      }
    }
  }
  return mapping;
}

export function hasRequiredMapping(mapping: ColumnMapping): boolean {
  return REQUIRED_MPESA_FIELDS.every((f) => mapping[f] !== undefined);
}

/** Statements often start with a preamble; the header is the first row that maps the required fields. */
export function findHeaderRow(rows: readonly string[][], maxScan = 15): number {
  for (let i = 0; i < Math.min(rows.length, maxScan); i++) {
    if (hasRequiredMapping(guessMapping(rows[i]!))) return i;
  }
  return -1;
}

// ---------------------------------------------------------------------------
// Values
// ---------------------------------------------------------------------------

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * Statement dates are Nairobi local time. Accepts "2026-12-18 10:04:23",
 * "18/12/2026 10:04", "18-12-2026 1:04 PM" (day first) and ISO with offset.
 */
export function parseMpesaDate(raw: string): string | null {
  const s = raw.trim();
  if (!s) return null;
  if (/T.*([zZ]|[+-]\d{2}:?\d{2})$/.test(s) && !Number.isNaN(Date.parse(s))) return toNairobiIso(s);

  let y: number, mo: number, d: number;
  let h = 0, mi = 0, sec = 0;
  let ampm: string | undefined;
  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?/.exec(s);
  if (iso) {
    [y, mo, d] = [Number(iso[1]), Number(iso[2]), Number(iso[3])];
    h = Number(iso[4] ?? 0);
    mi = Number(iso[5] ?? 0);
    sec = Number(iso[6] ?? 0);
  } else {
    const dmy = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})(?:[ ,T]+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([AaPp][Mm])?)?/.exec(s);
    if (!dmy) return null;
    d = Number(dmy[1]);
    mo = Number(dmy[2]);
    y = Number(dmy[3]!.length === 2 ? `20${dmy[3]}` : dmy[3]);
    h = Number(dmy[4] ?? 0);
    mi = Number(dmy[5] ?? 0);
    sec = Number(dmy[6] ?? 0);
    ampm = dmy[7]?.toLowerCase();
  }
  if (ampm === 'pm' && h < 12) h += 12;
  if (ampm === 'am' && h === 12) h = 0;
  if (h > 23 || mi > 59 || sec > 59) return null;
  const date = `${y}-${pad(mo)}-${pad(d)}`;
  if (!isBusinessDate(date)) return null;
  return `${date}T${pad(h)}:${pad(mi)}:${pad(sec)}.000+03:00`;
}

/** "2547****5678 - JOHN DOE" -> phone and name. */
export function parseOtherParty(raw: string): { phone: string | null; name: string | null } {
  const s = raw.trim();
  if (!s) return { phone: null, name: null };
  const m = /^(\+?[\d*][\d* ]{5,})\s*-\s*(.+)$/.exec(s);
  if (m) return { phone: m[1]!.replace(/\s/g, ''), name: m[2]!.trim() || null };
  if (/^\+?[\d*]{6,}$/.test(s)) return { phone: s, name: null };
  return { phone: null, name: s };
}

/** "Pay Bill from 2547****678 - JOHN DOE Acc. KDA123X" -> phone, name, account reference. */
export function parseDetails(raw: string): { phone: string | null; name: string | null; reference: string | null } {
  const m = /(\+?\d[\d*]{5,})\s*-\s*([A-Za-z][A-Za-z .'-]*?)(?:\s+Acc(?:ount)?\.?(?:\s*(?:No\.?|Number))?\s*[:.]?\s*(\S+))?\s*$/i.exec(raw.trim());
  if (!m) return { phone: null, name: null, reference: null };
  return { phone: m[1] ?? null, name: m[2]?.trim() || null, reference: m[3] ?? null };
}

// ---------------------------------------------------------------------------
// Rows
// ---------------------------------------------------------------------------

export interface ParsedMpesaRow {
  /** 1-based line number in the file, for error messages. */
  line: number;
  receiptNo: string;
  amount: number;
  receivedAt: string;
  payerPhone: string | null;
  payerName: string | null;
  reference: string | null;
}

export type MpesaRowErrorCode = 'missing_receipt' | 'bad_amount' | 'bad_date';

export interface MpesaParseResult {
  rows: ParsedMpesaRow[];
  errors: { line: number; code: MpesaRowErrorCode }[];
  /** Withdrawals, zero amounts and non-completed transactions. */
  skipped: number;
  duplicatesInFile: number;
}

export function parseMpesaRows(rows: readonly string[][], mapping: ColumnMapping, headerRow: number): MpesaParseResult {
  const result: MpesaParseResult = { rows: [], errors: [], skipped: 0, duplicatesInFile: 0 };
  const seen = new Set<string>();

  for (let i = headerRow + 1; i < rows.length; i++) {
    const r = rows[i]!;
    const line = i + 1;
    const cell = (f: MpesaField) => {
      const idx = mapping[f];
      return idx === undefined ? '' : (r[idx] ?? '').trim();
    };

    const status = cell('status');
    if (status && !/^completed$/i.test(status)) {
      result.skipped++;
      continue;
    }
    const amountRaw = cell('amount');
    if (!amountRaw) {
      result.skipped++;
      continue;
    }
    const amount = parseKes(amountRaw);
    if (amount === null) {
      result.errors.push({ line, code: 'bad_amount' });
      continue;
    }
    if (amount <= 0) {
      result.skipped++;
      continue;
    }
    const receiptNo = cell('receiptNo').toUpperCase();
    if (!receiptNo) {
      result.errors.push({ line, code: 'missing_receipt' });
      continue;
    }
    const receivedAt = parseMpesaDate(cell('receivedAt'));
    if (!receivedAt) {
      result.errors.push({ line, code: 'bad_date' });
      continue;
    }
    if (seen.has(receiptNo)) {
      result.duplicatesInFile++;
      continue;
    }
    seen.add(receiptNo);

    const party = parseOtherParty(cell('payerPhone'));
    const details = parseDetails(cell('details'));
    result.rows.push({
      line,
      receiptNo,
      amount,
      receivedAt,
      payerPhone: party.phone ?? details.phone,
      payerName: cell('payerName') || party.name || details.name,
      reference: cell('reference') || details.reference,
    });
  }
  return result;
}

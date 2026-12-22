import { describe, expect, it } from 'vitest';
import {
  findHeaderRow,
  guessMapping,
  hasRequiredMapping,
  parseCsv,
  parseDetails,
  parseMpesaDate,
  parseMpesaRows,
  parseOtherParty,
} from './mpesaCsv';

const ORG_PORTAL = `Organization Name,Sparkle Auto Spa
Statement Period,18-12-2026 to 18-12-2026
Receipt No.,Completion Time,Initiation Time,Details,Transaction Status,Paid In,Withdrawn,Balance,Reason Type,Other Party Info,Linked Transaction ID,A/C No.
SLK4H7X2QP,2026-12-18 10:04:23,2026-12-18 10:04:20,Pay Bill from 2547****5678 - JOHN DOE Acc. KDA123X,Completed,800.00,,12800.00,Pay Bill Online,2547****5678 - JOHN DOE,,KDA123X
SLK4H7X2QQ,2026-12-18 11:30:00,2026-12-18 11:30:00,Pay Bill from 2547****1111 - MARY W,Completed,"1,500.00",,14300.00,Pay Bill Online,2547****1111 - MARY W,,
SLK4H7X2QR,2026-12-18 12:00:00,2026-12-18 12:00:00,Business Charge,Completed,,30.00,14270.00,Charge,,,
SLK4H7X2QS,2026-12-18 12:10:00,2026-12-18 12:10:00,Pay Bill,Failed,500.00,,14270.00,,,,
SLK4H7X2QP,2026-12-18 10:04:23,2026-12-18 10:04:20,dup,Completed,800.00,,,,,,
`;

describe('parseCsv', () => {
  it('handles quotes, escaped quotes, CRLF, BOM and blank lines', () => {
    const rows = parseCsv('\uFEFFa,b,c\r\n"1,000","say ""hi""",x\r\n\r\nlast,,\n');
    expect(rows).toEqual([
      ['a', 'b', 'c'],
      ['1,000', 'say "hi"', 'x'],
      ['last', '', ''],
    ]);
  });

  it('detects semicolon delimiters', () => {
    expect(parseCsv('a;b\n1;2')).toEqual([
      ['a', 'b'],
      ['1', '2'],
    ]);
  });
});

describe('column mapping', () => {
  it('maps Safaricom org portal headers', () => {
    const rows = parseCsv(ORG_PORTAL);
    const h = findHeaderRow(rows);
    expect(h).toBe(2);
    const m = guessMapping(rows[h]!);
    expect(m).toMatchObject({ receiptNo: 0, receivedAt: 1, details: 3, status: 4, amount: 5, payerPhone: 9, reference: 11 });
    expect(hasRequiredMapping(m)).toBe(true);
  });

  it('maps a simple export', () => {
    const m = guessMapping(['Transaction ID', 'Date', 'Amount', 'Phone', 'Name', 'Account']);
    expect(m).toEqual({ receiptNo: 0, receivedAt: 1, amount: 2, payerPhone: 3, payerName: 4, reference: 5 });
  });

  it('reports missing required columns', () => {
    expect(hasRequiredMapping(guessMapping(['foo', 'bar']))).toBe(false);
    expect(findHeaderRow([['foo'], ['bar']])).toBe(-1);
  });
});

describe('parseMpesaRows', () => {
  it('keeps completed paid-in rows and skips the rest', () => {
    const rows = parseCsv(ORG_PORTAL);
    const h = findHeaderRow(rows);
    const r = parseMpesaRows(rows, guessMapping(rows[h]!), h);
    expect(r.rows).toHaveLength(2);
    expect(r.rows[0]).toMatchObject({
      receiptNo: 'SLK4H7X2QP',
      amount: 800,
      receivedAt: '2026-12-18T10:04:23.000+03:00',
      payerPhone: '2547****5678',
      payerName: 'JOHN DOE',
      reference: 'KDA123X',
    });
    expect(r.rows[1]!.amount).toBe(1500);
    expect(r.skipped).toBe(2); // withdrawal + failed
    expect(r.duplicatesInFile).toBe(1);
    expect(r.errors).toEqual([]);
  });

  it('reports bad rows with line numbers', () => {
    const rows = parseCsv('Receipt,Date,Amount\nABC123,not a date,500\n,2026-12-18,500\nXYZ999,2026-12-18,abc');
    const r = parseMpesaRows(rows, guessMapping(rows[0]!), 0);
    expect(r.errors).toEqual([
      { line: 2, code: 'bad_date' },
      { line: 3, code: 'missing_receipt' },
      { line: 4, code: 'bad_amount' },
    ]);
  });
});

describe('value parsers', () => {
  it.each([
    ['2026-12-18 10:04:23', '2026-12-18T10:04:23.000+03:00'],
    ['18/12/2026 10:04', '2026-12-18T10:04:00.000+03:00'],
    ['18-12-2026 1:04 PM', '2026-12-18T13:04:00.000+03:00'],
    ['18/12/26 12:30 AM', '2026-12-18T00:30:00.000+03:00'],
    ['2026-12-18T07:04:00Z', '2026-12-18T10:04:00.000+03:00'],
  ])('parses date %s', (raw, iso) => {
    expect(parseMpesaDate(raw)).toBe(iso);
  });

  it.each(['', 'yesterday', '32/12/2026', '2026-02-30 10:00'])('rejects date %s', (raw) => {
    expect(parseMpesaDate(raw)).toBeNull();
  });

  it('parses other party info and details', () => {
    expect(parseOtherParty('2547****5678 - JOHN DOE')).toEqual({ phone: '2547****5678', name: 'JOHN DOE' });
    expect(parseOtherParty('254712345678')).toEqual({ phone: '254712345678', name: null });
    expect(parseDetails('Pay Bill from 2547****678 - JOHN DOE Acc. KDA123X')).toEqual({
      phone: '2547****678',
      name: 'JOHN DOE',
      reference: 'KDA123X',
    });
    expect(parseDetails('Business Charge')).toEqual({ phone: null, name: null, reference: null });
  });
});

import { describe, expect, it } from 'vitest';
import { formatKenyanPhone, maskKenyanPhone, normalizeKenyanPhone, phonesMatch } from './phone';
import { formatPlate, isLikelyKenyanPlate, normalizePlate, platesEqual, referenceContainsPlate } from './plate';

describe('Kenyan phone numbers', () => {
  it.each([
    ['0712345678', '254712345678'],
    ['712345678', '254712345678'],
    ['+254 712 345 678', '254712345678'],
    ['254712345678', '254712345678'],
    ['0110 123 456', '254110123456'],
  ])('normalises %s', (input, expected) => {
    expect(normalizeKenyanPhone(input)).toBe(expected);
  });

  it.each(['', '12345', '0812345678', '+255712345678', '07123456789'])('rejects %s', (input) => {
    expect(normalizeKenyanPhone(input)).toBeNull();
  });

  it('formats and masks for display', () => {
    expect(formatKenyanPhone('0712345678')).toBe('+254 712 345 678');
    expect(maskKenyanPhone('0712345678')).toBe('+254 7** *** 678');
    expect(formatKenyanPhone('garbage')).toBe('garbage');
  });

  it('matches masked statement phones digit by digit', () => {
    expect(phonesMatch('2547****5678', '0712345678')).toBe(true);
    expect(phonesMatch('0712***678', '+254712345678')).toBe(true);
    expect(phonesMatch('2547****5679', '0712345678')).toBe(false);
    expect(phonesMatch('254712345678', '0712345678')).toBe(true);
  });

  it('refuses to match when too few digits are visible', () => {
    expect(phonesMatch('254*********', '0712345678')).toBe(false);
    expect(phonesMatch(null, '0712345678')).toBe(false);
    expect(phonesMatch('2547****5678', null)).toBe(false);
  });
});

describe('Kenyan plates', () => {
  it('normalises and formats', () => {
    expect(normalizePlate(' kda-123 x ')).toBe('KDA123X');
    expect(formatPlate('kda123x')).toBe('KDA 123X');
    expect(formatPlate('KMDA123X')).toBe('KMDA 123X');
    expect(formatPlate('GK123A')).toBe('GK 123A');
    expect(formatPlate('kaa123')).toBe('KAA 123');
  });

  it('keeps unfamiliar shapes as typed (normalised)', () => {
    expect(formatPlate('UAX 001')).toBe('UAX 001');
    expect(formatPlate('XYZ')).toBe('XYZ');
    expect(isLikelyKenyanPlate('XYZ')).toBe(false);
    expect(isLikelyKenyanPlate('KCB 456Y')).toBe(true);
  });

  it('compares plates ignoring spacing and case', () => {
    expect(platesEqual('KDG 789Z', 'kdg789z')).toBe(true);
    expect(platesEqual('', '')).toBe(false);
  });

  it('finds the plate inside a Paybill account reference', () => {
    expect(referenceContainsPlate('kda 123x wash', 'KDA 123X')).toBe(true);
    expect(referenceContainsPlate('KCB456Y', 'KDA 123X')).toBe(false);
    expect(referenceContainsPlate('anything', 'KD')).toBe(false);
  });
});

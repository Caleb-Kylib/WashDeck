import { describe, expect, it } from 'vitest';
import en from './en.json';
import sw from './sw.json';

function keys(obj: Record<string, unknown>, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === 'object' ? keys(v as Record<string, unknown>, `${prefix}${k}.`) : [`${prefix}${k}`],
  );
}

const placeholders = (s: string) => [...s.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]).sort();

describe('locales', () => {
  it('English and Kiswahili have the same keys', () => {
    expect(keys(sw).sort()).toEqual(keys(en).sort());
  });

  it('translations keep the same interpolation placeholders', () => {
    const get = (o: unknown, path: string) => path.split('.').reduce<unknown>((a, k) => (a as Record<string, unknown>)[k], o);
    for (const k of keys(en)) {
      expect(placeholders(String(get(sw, k))), k).toEqual(placeholders(String(get(en, k))));
    }
  });

  it('has no empty strings', () => {
    const get = (o: unknown, path: string) => path.split('.').reduce<unknown>((a, k) => (a as Record<string, unknown>)[k], o);
    for (const k of keys(en)) {
      expect(String(get(en, k)).trim(), `en.${k}`).not.toBe('');
      expect(String(get(sw, k)).trim(), `sw.${k}`).not.toBe('');
    }
  });
});

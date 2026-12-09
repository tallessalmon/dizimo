import { describe, expect, it } from 'vitest';
import { toDateRange } from './date-range';
import { toNoon } from './dates';

describe('toNoon', () => {
  it('mantém o dia informado, gravando ao meio-dia', () => {
    const d = toNoon('2026-12-01') as Date;
    expect(d.getFullYear()).toBe(2026);
    expect(d.getMonth()).toBe(11);
    expect(d.getDate()).toBe(1);
    expect(d.getHours()).toBe(12);
  });

  it('ignora valores vazios e inválidos', () => {
    expect(toNoon('')).toBe('');
    expect(toNoon(undefined)).toBeUndefined();
    expect(toNoon('abc')).toBe('abc');
  });
});

describe('toDateRange', () => {
  it('cobre os meses inteiros no modo mensal', () => {
    const r = toDateRange('2026-02', '2026-03', 'month');
    expect(r.gte.getDate()).toBe(1);
    expect(r.gte.getMonth()).toBe(1);
    expect(r.lte.getMonth()).toBe(2);
    expect(r.lte.getDate()).toBe(31);
  });

  it('usa o ano corrente quando não há datas', () => {
    const r = toDateRange();
    expect(r.gte.getFullYear()).toBe(new Date().getFullYear());
    expect(r.gte.getMonth()).toBe(0);
    expect(r.lte.getMonth()).toBe(11);
  });

  it('recusa intervalo invertido', () => {
    expect(() => toDateRange('2026-05-10', '2026-05-01')).toThrow(
      'A data inicial é maior que a final',
    );
  });
});

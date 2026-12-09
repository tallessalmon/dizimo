import dayjs from 'dayjs';

/**
 * Converte "YYYY-MM-DD", "YYYY-MM" ou ISO para um Date às 12:00 (horário local).
 * Gravar ao meio-dia evita que o fuso horário "volte" a data para o dia/mês anterior.
 */
export function toNoon(value: unknown): unknown {
  if (value === '' || value === null || value === undefined) return value;
  if (typeof value !== 'string' && !(value instanceof Date)) return value;
  const d = dayjs(value);
  return d.isValid() ? d.hour(12).minute(0).second(0).millisecond(0).toDate() : value;
}

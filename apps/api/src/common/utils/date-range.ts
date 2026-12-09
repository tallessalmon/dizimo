import { BadRequestException } from '@nestjs/common';
import dayjs from 'dayjs';

export interface DateRange {
  gte: Date;
  lte: Date;
}

/**
 * Converte `from`/`to` (YYYY-MM-DD ou YYYY-MM) num intervalo fechado.
 * Sem datas, usa o ano corrente.
 */
export function toDateRange(from?: string, to?: string, unit: 'day' | 'month' = 'day'): DateRange {
  const start = from ? dayjs(from) : dayjs().startOf('year');
  const end = to ? dayjs(to) : from ? dayjs(from) : dayjs().endOf('year');
  if (!start.isValid() || !end.isValid()) {
    throw new BadRequestException('Datas inválidas');
  }
  const gte = start.startOf(unit).toDate();
  const lte = end.endOf(unit).toDate();
  if (gte > lte) {
    throw new BadRequestException('A data inicial é maior que a final');
  }
  return { gte, lte };
}

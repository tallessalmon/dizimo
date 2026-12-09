import dayjs from 'dayjs';
import 'dayjs/locale/pt-br';

dayjs.locale('pt-br');

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
export const money = (v: number | null | undefined) => brl.format(v ?? 0);
export const date = (v?: string | null) => (v ? dayjs(v).format('DD/MM/YYYY') : '—');
export const monthRef = (v?: string | null) => (v ? dayjs(v).format('MMM/YYYY') : '—');
export const dateTime = (v?: string | null) => (v ? dayjs(v).format('DD/MM/YYYY HH:mm') : '—');

/** Aceita "1.234,56", "1234,56" ou "1234.56". */
export function parseMoney(input: string | number): number {
  if (typeof input === 'number') return input;
  const s = input.trim().replace(/[^\d,.-]/g, '');
  const normalized = s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s;
  return Number(normalized);
}

export function phone(v?: string | null) {
  const d = (v ?? '').replace(/\D/g, '');
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return v || '—';
}

export function cpf(v?: string | null) {
  const d = (v ?? '').replace(/\D/g, '');
  return d.length === 11
    ? `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`
    : v || '—';
}

export const whatsappLink = (v?: string | null) => {
  const d = (v ?? '').replace(/\D/g, '');
  return d ? `https://wa.me/${d.startsWith('55') ? d : `55${d}`}` : undefined;
};

/** Forma de devolução (lançamentos antigos podem não ter). */
export const paymentLabel = (mode?: string | null, bank?: string) =>
  mode === 'pix' ? `PIX${bank ? ` (${bank})` : ''}` : mode === 'dinheiro' ? 'Dinheiro' : '—';

export const firstName = (full?: string) => {
  const f = (full ?? '').trim().split(/\s+/)[0] ?? '';
  return f.charAt(0).toUpperCase() + f.slice(1).toLowerCase();
};

/** Compara textos ignorando acentos e maiúsculas. */
export const normalize = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/**
 * Gera o "PIX Copia e Cola" (BR Code / EMV) estático, conforme o manual do Banco Central.
 * Substitui a biblioteca qrcode-pix, que estava sem manutenção.
 */
const field = (id: string, value: string) =>
  `${id}${value.length.toString().padStart(2, '0')}${value}`;

/** Remove acentos e caracteres fora do padrão aceito pelo BR Code. */
const clean = (s: string, max: number) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^A-Za-z0-9 $%*+\-./:]/g, '')
    .toUpperCase()
    .slice(0, max);

function crc16(payload: string) {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) crc = crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1;
    crc &= 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

export function pixPayload(opts: {
  key: string;
  name: string;
  city: string;
  amount?: number;
  description?: string;
  txid?: string;
}) {
  const account =
    field('00', 'br.gov.bcb.pix') +
    field('01', opts.key.trim()) +
    (opts.description ? field('02', clean(opts.description, 40)) : '');
  const payload =
    field('00', '01') +
    field('26', account) +
    field('52', '0000') +
    field('53', '986') +
    (opts.amount ? field('54', opts.amount.toFixed(2)) : '') +
    field('58', 'BR') +
    field('59', clean(opts.name, 25)) +
    field('60', clean(opts.city, 15)) +
    field('62', field('05', clean(opts.txid ?? '***', 25) || '***')) +
    '6304';
  return payload + crc16(payload);
}

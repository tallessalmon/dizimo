import { jsPDF } from 'jspdf';
import { autoTable } from 'jspdf-autotable';
import dayjs from 'dayjs';

const hexToRgb = (hex: string): [number, number, number] => {
  const h = hex.replace('#', '');
  const full =
    h.length === 3
      ? h
          .split('')
          .map((c) => c + c)
          .join('')
      : h;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as [number, number, number];
};

/** Exporta uma tabela simples para PDF (A4), com cabeçalho na cor do tema e linha de total. */
export function exportTablePdf(opts: {
  title: string;
  subtitle: string;
  parishName: string;
  color: string;
  head: string[];
  body: (string | number)[][];
  foot: string[];
  fileName: string;
}) {
  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text(opts.title, 14, 18);
  doc.setFontSize(10);
  doc.setTextColor(110);
  doc.text(`${opts.parishName}. ${opts.subtitle}`, 14, 25);
  autoTable(doc, {
    head: [opts.head],
    body: opts.body,
    foot: [opts.foot],
    startY: 31,
    styles: { fontSize: 8.5 },
    headStyles: { fillColor: hexToRgb(opts.color), textColor: 255 },
    footStyles: { fillColor: [255, 255, 255], textColor: 20, fontStyle: 'bold', fontSize: 10 },
    columnStyles: { [opts.head.length - 1]: { halign: 'right' } },
    didParseCell: (d) => {
      if (d.column.index === opts.head.length - 1) d.cell.styles.halign = 'right';
    },
    didDrawPage: () => {
      doc.setFontSize(8);
      doc.setTextColor(140);
      doc.text(
        `Gerado em ${dayjs().format('DD/MM/YYYY HH:mm')}`,
        14,
        doc.internal.pageSize.getHeight() - 8,
      );
    },
  });
  doc.save(opts.fileName);
}

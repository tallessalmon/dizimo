import { useState } from 'react';
import { Statistic } from 'antd';
import { useQuery } from '@tanstack/react-query';
import dayjs, { type Dayjs } from 'dayjs';
import { ReportShell } from './ReportShell';
import { api } from '../../lib/api';
import { useSettings } from '../../lib/settings';
import { date, money, monthRef, paymentLabel } from '../../lib/format';
import { exportTablePdf } from '../../lib/pdf';
import type { Tithe } from '../../lib/types';

export default function TitheReport() {
  const settings = useSettings();
  const [range, setRange] = useState<[Dayjs, Dayjs]>([dayjs().startOf('month'), dayjs()]);
  const [community, setCommunity] = useState<string>();
  const from = range[0].format('YYYY-MM');
  const to = range[1].format('YYYY-MM');

  const { data = [], isLoading } = useQuery({
    queryKey: ['tithes', 'report', from, to, community],
    queryFn: () =>
      api.get<Tithe[]>('tithes', { params: { from, to, community } }).then((r) => r.data),
  });
  const pix = data.filter((t) => t.mode_pay === 'pix').reduce((s, t) => s + t.value, 0);
  const period =
    from === to
      ? monthRef(range[0].toISOString())
      : `${monthRef(range[0].toISOString())} a ${monthRef(range[1].toISOString())}`;

  return (
    <ReportShell<Tithe>
      title="Relatório de dízimo"
      description="Devoluções pelo mês de referência."
      picker="month"
      range={range}
      onRange={setRange}
      community={community}
      onCommunity={setCommunity}
      data={data}
      loading={isLoading}
      extraStats={<Statistic title="Via PIX" value={pix} formatter={(v) => money(Number(v))} />}
      onExport={() =>
        exportTablePdf({
          title: 'Relatório de dízimo',
          subtitle: `${period}${community ? `, comunidade ${community}` : ''}`,
          parishName: settings.parishName,
          color: settings.theme.primary,
          head: ['Mês', 'Dizimista', 'Comunidade', 'Forma', 'Lançado em', 'Valor'],
          body: data.map((t) => [
            monthRef(t.date),
            t.tither?.fullName ?? '',
            t.community,
            paymentLabel(t.mode_pay, t.bank?.bank_name),
            date(t.created_at),
            money(t.value),
          ]),
          foot: ['Total', '', '', '', '', money(data.reduce((s, t) => s + t.value, 0))],
          fileName: `dizimo-${from}-a-${to}.pdf`,
        })
      }
      columns={[
        { title: 'Mês', dataIndex: 'date', render: (v) => monthRef(v), width: 110 },
        {
          title: 'Dizimista',
          dataIndex: ['tither', 'fullName'],
          sorter: (a, b) => (a.tither?.fullName ?? '').localeCompare(b.tither?.fullName ?? ''),
        },
        { title: 'Comunidade', dataIndex: 'community', responsive: ['md'] },
        {
          title: 'Forma',
          dataIndex: 'mode_pay',
          render: (v, r) => paymentLabel(v, r.bank?.bank_name),
          responsive: ['lg'],
        },
        {
          title: 'Lançado em',
          dataIndex: 'created_at',
          render: (v) => date(v),
          responsive: ['lg'],
        },
        {
          title: 'Valor',
          dataIndex: 'value',
          align: 'right',
          sorter: (a, b) => a.value - b.value,
          render: (v) => <span className="money">{money(v)}</span>,
        },
      ]}
    />
  );
}

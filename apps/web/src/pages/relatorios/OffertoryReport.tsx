import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import dayjs, { type Dayjs } from 'dayjs';
import { ReportShell } from './ReportShell';
import { api } from '../../lib/api';
import { useSettings } from '../../lib/settings';
import { date, money } from '../../lib/format';
import { exportTablePdf } from '../../lib/pdf';
import type { Offertory } from '../../lib/types';

export default function OffertoryReport() {
  const settings = useSettings();
  const [range, setRange] = useState<[Dayjs, Dayjs]>([dayjs().startOf('month'), dayjs()]);
  const [community, setCommunity] = useState<string>();
  const from = range[0].format('YYYY-MM-DD');
  const to = range[1].format('YYYY-MM-DD');

  const { data = [], isLoading } = useQuery({
    queryKey: ['offertories', 'report', from, to, community],
    queryFn: () =>
      api.get<Offertory[]>('offertories', { params: { from, to, community } }).then((r) => r.data),
  });

  return (
    <ReportShell<Offertory>
      title="Relatório de ofertório"
      description="Valores recolhidos nas celebrações."
      picker="date"
      range={range}
      onRange={setRange}
      community={community}
      onCommunity={setCommunity}
      data={data}
      loading={isLoading}
      onExport={() =>
        exportTablePdf({
          title: 'Relatório de ofertório',
          subtitle: `${date(from)} a ${date(to)}${community ? `, comunidade ${community}` : ''}`,
          parishName: settings.parishName,
          color: settings.theme.primary,
          head: ['Data', 'Comunidade', 'Lançado por', 'Valor'],
          body: data.map((o) => [date(o.date), o.community, o.user?.name ?? '', money(o.value)]),
          foot: ['Total', '', '', money(data.reduce((s, o) => s + o.value, 0))],
          fileName: `ofertorio-${from}-a-${to}.pdf`,
        })
      }
      columns={[
        {
          title: 'Data',
          dataIndex: 'date',
          render: (v) => date(v),
          sorter: (a, b) => a.date.localeCompare(b.date),
        },
        { title: 'Comunidade', dataIndex: 'community' },
        { title: 'Lançado por', dataIndex: ['user', 'name'], responsive: ['md'] },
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

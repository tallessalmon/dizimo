import Chart from 'react-apexcharts';
import type { ApexOptions } from 'apexcharts';
import { money } from '../../lib/format';
import { AXIS, SERIES } from './colors';
import type { DashboardData } from '../../lib/types';

/** Total arrecadado (dízimo + ofertório) por comunidade — barras horizontais, uma série. */
export default function CommunityChart({ data }: { data: DashboardData['byCommunity'] }) {
  const options: ApexOptions = {
    chart: { toolbar: { show: false }, fontFamily: 'inherit', animations: { enabled: false } },
    colors: [SERIES.tithe],
    plotOptions: {
      bar: {
        horizontal: true,
        barHeight: data.length < 3 ? '38%' : '62%',
        borderRadius: 4,
        borderRadiusApplication: 'end',
      },
    },
    dataLabels: {
      enabled: true,
      formatter: (v) => money(Number(v)),
      textAnchor: 'start',
      offsetX: 8,
      style: { colors: [AXIS.text], fontWeight: 600, fontSize: '13px' },
    },
    xaxis: {
      categories: data.map((c) => c.community),
      // folga à direita para o valor escrito após a barra
      max: Math.max(...data.map((c) => c.tithe + c.offertory)) * 1.35,
      labels: { show: false },
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
    yaxis: { labels: { style: { colors: AXIS.text, fontSize: '13px' }, maxWidth: 180 } },
    grid: { show: false },
    tooltip: {
      y: {
        formatter: (_v, opts) => {
          const c = data[(opts as { dataPointIndex: number }).dataPointIndex];
          return `${money(c.tithe + c.offertory)} (dízimo ${money(c.tithe)}, ofertório ${money(c.offertory)})`;
        },
      },
    },
    legend: { show: false },
  };
  return (
    <Chart
      type="bar"
      height={Math.max(160, data.length * 52)}
      options={{
        ...options,
        plotOptions: { bar: { ...options.plotOptions!.bar, dataLabels: { position: 'top' } } },
      }}
      series={[
        { name: 'Total', data: data.map((c) => Math.round((c.tithe + c.offertory) * 100) / 100) },
      ]}
    />
  );
}

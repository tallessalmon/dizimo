import Chart from 'react-apexcharts';
import type { ApexOptions } from 'apexcharts';
import { money } from '../../lib/format';
import { AXIS, SERIES } from './colors';
import type { DashboardData } from '../../lib/types';

const MONTHS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
const compact = new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 });

export default function MonthlyChart({ data }: { data: DashboardData['monthly'] }) {
  const options: ApexOptions = {
    chart: { toolbar: { show: false }, fontFamily: 'inherit', animations: { enabled: false } },
    colors: [SERIES.tithe, SERIES.offertory],
    plotOptions: { bar: { columnWidth: '58%', borderRadius: 4, borderRadiusApplication: 'end' } },
    stroke: { show: true, width: 2, colors: ['transparent'] },
    dataLabels: { enabled: false },
    xaxis: {
      categories: MONTHS,
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: { style: { colors: AXIS.text } },
    },
    yaxis: {
      labels: { style: { colors: AXIS.text }, formatter: (v) => `R$ ${compact.format(v)}` },
    },
    grid: { borderColor: AXIS.grid, strokeDashArray: 0, xaxis: { lines: { show: false } } },
    legend: {
      position: 'top',
      horizontalAlign: 'left',
      fontSize: '14px',
      labels: { colors: AXIS.text },
      markers: { size: 6 },
    },
    tooltip: { shared: true, intersect: false, y: { formatter: (v) => money(v) } },
  };
  return (
    <Chart
      type="bar"
      height={300}
      options={options}
      series={[
        { name: 'Dízimo', data: data.map((m) => m.tithe) },
        { name: 'Ofertório', data: data.map((m) => m.offertory) },
      ]}
    />
  );
}

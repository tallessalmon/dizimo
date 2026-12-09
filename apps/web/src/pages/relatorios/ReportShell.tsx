import type { ReactNode } from 'react';
import {
  Button,
  Card,
  DatePicker,
  Select,
  Space,
  Statistic,
  Table,
  type TableColumnsType,
} from 'antd';
import { FilePdfOutlined } from '@ant-design/icons';
import type { Dayjs } from 'dayjs';
import { PageHeader } from '../../components/PageHeader';
import { useAuth } from '../../lib/auth';
import { useActiveCommunities } from '../../lib/queries';
import { money } from '../../lib/format';

/** Estrutura comum dos relatórios: filtros numa linha, total e tabela. */
export function ReportShell<T extends { id: number; value: number }>(props: {
  title: string;
  description: string;
  picker: 'month' | 'date';
  range: [Dayjs, Dayjs];
  onRange: (r: [Dayjs, Dayjs]) => void;
  community?: string;
  onCommunity: (c?: string) => void;
  data: T[];
  loading: boolean;
  columns: TableColumnsType<T>;
  onExport: () => void;
  extraStats?: ReactNode;
}) {
  const { isAdmin } = useAuth();
  const { data: communities } = useActiveCommunities();
  const total = props.data.reduce((s, r) => s + r.value, 0);

  return (
    <>
      <PageHeader
        title={props.title}
        description={props.description}
        actions={
          <Button icon={<FilePdfOutlined />} onClick={props.onExport} disabled={!props.data.length}>
            Exportar PDF
          </Button>
        }
      />
      <Card variant="borderless" style={{ marginBottom: 16 }}>
        <Space
          wrap
          size={[24, 16]}
          align="end"
          style={{ width: '100%', justifyContent: 'space-between' }}
        >
          <Space wrap>
            <DatePicker.RangePicker
              picker={props.picker}
              format={props.picker === 'month' ? 'MM/YYYY' : 'DD/MM/YYYY'}
              value={props.range}
              allowClear={false}
              onChange={(v) => v?.[0] && v[1] && props.onRange([v[0], v[1]])}
            />
            {isAdmin && (
              <Select
                allowClear
                placeholder="Todas as comunidades"
                style={{ minWidth: 220 }}
                value={props.community}
                onChange={props.onCommunity}
                options={communities.map((c) => ({ value: c.name, label: c.name }))}
              />
            )}
          </Space>
          <Space size={32} wrap>
            {props.extraStats}
            <Statistic
              title={`Total (${props.data.length} lançamentos)`}
              value={total}
              formatter={(v) => money(Number(v))}
            />
          </Space>
        </Space>
      </Card>
      <Table<T>
        rowKey="id"
        loading={props.loading}
        dataSource={props.data}
        columns={props.columns}
        scroll={{ x: 640 }}
        pagination={{ defaultPageSize: 25, showSizeChanger: true, hideOnSinglePage: true }}
        locale={{ emptyText: 'Nenhum lançamento no período' }}
      />
    </>
  );
}

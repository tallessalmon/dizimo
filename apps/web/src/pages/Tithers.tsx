import { useMemo, useState } from 'react';
import {
  App,
  Button,
  Grid,
  Input,
  Popconfirm,
  Select,
  Space,
  Table,
  Tag,
  Tooltip,
  Typography,
  type TableColumnsType,
} from 'antd';
import {
  DeleteOutlined,
  EditOutlined,
  HeartOutlined,
  PlusOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { PageHeader } from '../components/PageHeader';
import { TitheDrawer } from '../components/TitheDrawer';
import { TitherDrawer } from '../components/TitherDrawer';
import { api, errorMessage } from '../lib/api';
import { useAuth } from '../lib/auth';
import { useActiveCommunities, useTithers } from '../lib/queries';
import {
  cpf,
  date,
  money,
  monthRef,
  normalize,
  paymentLabel,
  phone,
  whatsappLink,
} from '../lib/format';
import type { Tithe, Tither } from '../lib/types';

function TitheHistory({ titherId }: { titherId: number }) {
  const { isAdmin } = useAuth();
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['tithes', 'by-tither', titherId],
    queryFn: () => api.get<Tithe[]>(`tithers/${titherId}/tithes`).then((r) => r.data),
  });
  const remove = useMutation({
    mutationFn: (id: number) => api.delete(`tithes/${id}`),
    onSuccess: () => {
      message.success('Lançamento excluído');
      queryClient.invalidateQueries({ queryKey: ['tithes'] });
      queryClient.invalidateQueries({ queryKey: ['tithers'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (e) => message.error(errorMessage(e)),
  });

  return (
    <Table<Tithe>
      size="small"
      rowKey="id"
      loading={isLoading}
      dataSource={data}
      pagination={false}
      locale={{ emptyText: 'Nenhuma devolução registrada' }}
      columns={[
        { title: 'Mês', dataIndex: 'date', render: (v) => monthRef(v) },
        {
          title: 'Valor',
          dataIndex: 'value',
          align: 'right',
          render: (v) => <span className="money">{money(v)}</span>,
        },
        {
          title: 'Forma',
          dataIndex: 'mode_pay',
          render: (v, r) => paymentLabel(v, r.bank?.bank_name),
        },
        { title: 'Comunidade', dataIndex: 'community' },
        { title: 'Lançado em', dataIndex: 'created_at', render: (v) => date(v) },
        ...(isAdmin
          ? [
              {
                title: '',
                key: 'del',
                width: 48,
                render: (_: unknown, r: Tithe) => (
                  <Popconfirm
                    title="Excluir este lançamento?"
                    okText="Excluir"
                    okButtonProps={{ danger: true }}
                    onConfirm={() => remove.mutate(r.id)}
                  >
                    <Button
                      type="text"
                      danger
                      size="small"
                      icon={<DeleteOutlined />}
                      aria-label="Excluir lançamento"
                    />
                  </Popconfirm>
                ),
              },
            ]
          : []),
      ]}
    />
  );
}

export default function Tithers() {
  const { isAdmin } = useAuth();
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const { data = [], isLoading } = useTithers();
  const { data: communities } = useActiveCommunities();
  const [search, setSearch] = useState('');
  const [community, setCommunity] = useState<string>();
  const [editing, setEditing] = useState<Tither | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [titheFor, setTitheFor] = useState<Tither | null>(null);
  const compact = !Grid.useBreakpoint().md;

  const remove = useMutation({
    mutationFn: (id: number) => api.delete(`tithers/${id}`),
    onSuccess: () => {
      message.success('Dizimista excluído');
      queryClient.invalidateQueries({ queryKey: ['tithers'] });
    },
    onError: (e) => message.error(errorMessage(e)),
  });

  const filtered = useMemo(() => {
    const q = normalize(search.trim());
    const digits = search.replace(/\D/g, '');
    return data.filter(
      (t) =>
        (!community || t.community === community) &&
        (!q ||
          normalize(t.fullName).includes(q) ||
          (digits.length >= 3 &&
            ((t.cpf ?? '').includes(digits) || (t.phone ?? '').includes(digits)))),
    );
  }, [data, search, community]);

  const thisMonth = dayjs().startOf('month');

  const columns: TableColumnsType<Tither> = [
    {
      title: 'Nome',
      dataIndex: 'fullName',
      sorter: (a, b) => a.fullName.localeCompare(b.fullName),
      render: (v, r) => (
        <div>
          <Typography.Text strong>{v}</Typography.Text>
          <br />
          <Typography.Text type="secondary" style={{ fontSize: 13 }}>
            {r.community}
            {r.cpf ? `, CPF ${cpf(r.cpf)}` : ''}
          </Typography.Text>
        </div>
      ),
    },
    {
      title: 'Celular',
      dataIndex: 'phone',
      responsive: ['md'],
      render: (v) =>
        v ? (
          <a href={whatsappLink(v)} target="_blank" rel="noreferrer">
            {phone(v)}
          </a>
        ) : (
          '—'
        ),
    },
    {
      title: 'Aniversário',
      dataIndex: 'birthday',
      responsive: ['lg'],
      sorter: (a, b) =>
        dayjs(a.birthday).format('MMDD').localeCompare(dayjs(b.birthday).format('MMDD')),
      render: (v) => dayjs(v).format('DD/MM'),
    },
    {
      title: 'Último dízimo',
      dataIndex: 'lastTithe',
      responsive: ['sm'],
      sorter: (a, b) => (a.lastTithe?.date ?? '').localeCompare(b.lastTithe?.date ?? ''),
      render: (_, r) =>
        r.lastTithe ? (
          <Space size={6} wrap>
            <span>{monthRef(r.lastTithe.date)}</span>
            <span className="money" style={{ color: 'var(--muted)' }}>
              {money(r.lastTithe.value)}
            </span>
            {dayjs(r.lastTithe.date).isSame(thisMonth, 'month') && (
              <Tag color="success">em dia</Tag>
            )}
          </Space>
        ) : (
          <Typography.Text type="secondary">Nenhum</Typography.Text>
        ),
    },
    {
      title: '',
      key: 'actions',
      align: 'right',
      width: compact ? 96 : 230,
      render: (_, r) => (
        // Os botões não devem abrir/fechar o histórico da linha
        <Space size={4} onClick={(e) => e.stopPropagation()}>
          <Button
            type="primary"
            ghost
            icon={<HeartOutlined />}
            onClick={() => setTitheFor(r)}
            aria-label={`Lançar dízimo de ${r.fullName}`}
          >
            {!compact && 'Dízimo'}
          </Button>
          <Tooltip title="Editar">
            <Button
              icon={<EditOutlined />}
              aria-label={`Editar ${r.fullName}`}
              onClick={() => {
                setEditing(r);
                setFormOpen(true);
              }}
            />
          </Tooltip>
          {isAdmin && !compact && (
            <Popconfirm
              title="Excluir dizimista?"
              description="Só é possível excluir quem não tem dízimos lançados."
              okText="Excluir"
              okButtonProps={{ danger: true }}
              onConfirm={() => remove.mutate(r.id)}
            >
              <Button danger icon={<DeleteOutlined />} aria-label={`Excluir ${r.fullName}`} />
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Dizimistas"
        description={`${data.length} cadastrados. Clique em uma linha para ver o histórico de devoluções.`}
        actions={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            Cadastrar dizimista
          </Button>
        }
      />
      <div className="table-toolbar">
        <Input
          allowClear
          prefix={<SearchOutlined />}
          placeholder="Buscar por nome, CPF ou celular"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Select
          allowClear
          placeholder="Todas as comunidades"
          style={{ minWidth: 220 }}
          value={community}
          onChange={setCommunity}
          options={communities.map((c) => ({ value: c.name, label: c.name }))}
        />
      </div>
      <Table<Tither>
        rowKey="id"
        loading={isLoading}
        dataSource={filtered}
        columns={columns}
        pagination={{
          defaultPageSize: 20,
          showSizeChanger: true,
          showTotal: (t) => `${t} dizimistas`,
        }}
        expandable={{
          expandedRowRender: (r) => <TitheHistory titherId={r.id} />,
          expandRowByClick: true,
        }}
        locale={{
          emptyText: search
            ? 'Ninguém encontrado com essa busca'
            : 'Nenhum dizimista cadastrado ainda',
        }}
        onRow={() => ({ style: { cursor: 'pointer' } })}
      />
      <TitherDrawer open={formOpen} tither={editing} onClose={() => setFormOpen(false)} />
      <TitheDrawer open={!!titheFor} tither={titheFor} onClose={() => setTitheFor(null)} />
    </>
  );
}

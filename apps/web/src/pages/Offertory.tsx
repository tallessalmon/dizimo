import {
  App,
  Button,
  Card,
  Col,
  DatePicker,
  Form,
  Input,
  Popconfirm,
  Row,
  Table,
  Typography,
} from 'antd';
import { DeleteOutlined } from '@ant-design/icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import dayjs, { type Dayjs } from 'dayjs';
import { PageHeader } from '../components/PageHeader';
import { api, errorMessage } from '../lib/api';
import { useAuth } from '../lib/auth';
import { date, money, parseMoney } from '../lib/format';
import type { Offertory as OffertoryT } from '../lib/types';

export default function Offertory() {
  const [form] = Form.useForm<{ date: Dayjs; value: string }>();
  const { message } = App.useApp();
  const { session, isAdmin } = useAuth();
  const queryClient = useQueryClient();
  const month = dayjs().format('YYYY-MM');

  const { data = [], isLoading } = useQuery({
    queryKey: ['offertories', month],
    queryFn: () =>
      api
        .get<OffertoryT[]>('offertories', {
          params: { from: `${month}-01`, to: dayjs().endOf('month').format('YYYY-MM-DD') },
        })
        .then((r) => r.data),
  });

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ['offertories'] });
    queryClient.invalidateQueries({ queryKey: ['dashboard'] });
  };

  const save = useMutation({
    mutationFn: (v: { date: Dayjs; value: string }) =>
      api.post('offertories', { date: v.date.format('YYYY-MM-DD'), value: parseMoney(v.value) }),
    onSuccess: (_r, v) => {
      message.success(
        `Ofertório de ${money(parseMoney(v.value))} lançado. Que Deus multiplique 🙏`,
      );
      form.resetFields();
      form.setFieldsValue({ date: dayjs() });
      refresh();
    },
    onError: (e) => message.error(errorMessage(e)),
  });

  const remove = useMutation({
    mutationFn: (id: number) => api.delete(`offertories/${id}`),
    onSuccess: () => {
      message.success('Lançamento excluído');
      refresh();
    },
    onError: (e) => message.error(errorMessage(e)),
  });

  const total = data.reduce((s, o) => s + o.value, 0);

  return (
    <>
      <PageHeader
        title="Ofertório"
        description={`Lançamentos das celebrações da comunidade ${session?.community}.`}
      />
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={9}>
          <Card title="Novo lançamento" variant="borderless">
            <Form
              form={form}
              layout="vertical"
              initialValues={{ date: dayjs() }}
              onFinish={(v) => save.mutate(v)}
              requiredMark={false}
            >
              <Form.Item
                name="date"
                label="Data da celebração"
                rules={[{ required: true, message: 'Informe a data' }]}
              >
                <DatePicker
                  format="DD/MM/YYYY"
                  style={{ width: '100%' }}
                  disabledDate={(d) => d.isAfter(dayjs(), 'day')}
                  allowClear={false}
                />
              </Form.Item>
              <Form.Item
                name="value"
                label="Valor recolhido"
                rules={[
                  { required: true, message: 'Informe o valor' },
                  {
                    validator: (_, v) =>
                      !v || parseMoney(v) > 0
                        ? Promise.resolve()
                        : Promise.reject(new Error('Valor inválido')),
                  },
                ]}
              >
                <Input prefix="R$" inputMode="decimal" placeholder="0,00" size="large" />
              </Form.Item>
              <Button type="primary" htmlType="submit" block size="large" loading={save.isPending}>
                Lançar ofertório
              </Button>
            </Form>
          </Card>
        </Col>
        <Col xs={24} lg={15}>
          <Card
            title={`Lançados em ${dayjs().format('MMMM')}`}
            variant="borderless"
            extra={
              <Typography.Text strong className="money">
                {money(total)}
              </Typography.Text>
            }
          >
            <Table<OffertoryT>
              rowKey="id"
              size="middle"
              loading={isLoading}
              dataSource={[...data].reverse()}
              pagination={{ pageSize: 8, hideOnSinglePage: true }}
              locale={{ emptyText: 'Nenhum ofertório lançado este mês' }}
              columns={[
                { title: 'Data', dataIndex: 'date', render: (v) => date(v) },
                ...(isAdmin
                  ? [{ title: 'Comunidade', dataIndex: 'community', responsive: ['md' as const] }]
                  : []),
                { title: 'Lançado por', dataIndex: ['user', 'name'], responsive: ['md'] },
                {
                  title: 'Valor',
                  dataIndex: 'value',
                  align: 'right',
                  render: (v: number) => <span className="money">{money(v)}</span>,
                },
                ...(isAdmin
                  ? [
                      {
                        key: 'del',
                        width: 48,
                        render: (_: unknown, r: OffertoryT) => (
                          <Popconfirm
                            title="Excluir este lançamento?"
                            okText="Excluir"
                            okButtonProps={{ danger: true }}
                            onConfirm={() => remove.mutate(r.id)}
                          >
                            <Button
                              type="text"
                              danger
                              icon={<DeleteOutlined />}
                              aria-label="Excluir"
                            />
                          </Popconfirm>
                        ),
                      },
                    ]
                  : []),
              ]}
            />
          </Card>
        </Col>
      </Row>
    </>
  );
}

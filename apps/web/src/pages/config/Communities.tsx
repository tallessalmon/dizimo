import { App, Button, Card, Form, Input, Switch, Table } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { PageHeader } from '../../components/PageHeader';
import { api, errorMessage } from '../../lib/api';
import { useCommunities } from '../../lib/queries';
import type { Community } from '../../lib/types';

export default function Communities() {
  const [form] = Form.useForm<{ name: string }>();
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const { data, isLoading } = useCommunities();
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['communities'] });

  const create = useMutation({
    mutationFn: (v: { name: string }) => api.post('communities', v),
    onSuccess: (_r, v) => {
      message.success(`Comunidade ${v.name} adicionada`);
      form.resetFields();
      refresh();
    },
    onError: (e) => message.error(errorMessage(e)),
  });
  const toggle = useMutation({
    mutationFn: (c: Community) => api.patch(`communities/${c.id}`, { status: !c.status }),
    onSuccess: refresh,
    onError: (e) => message.error(errorMessage(e)),
  });

  return (
    <>
      <PageHeader
        title="Comunidades"
        description="Comunidades desativadas deixam de aparecer nos cadastros, mas o histórico é mantido."
      />
      <Card variant="borderless" style={{ marginBottom: 16 }}>
        <Form form={form} layout="inline" onFinish={(v) => create.mutate(v)}>
          <Form.Item
            name="name"
            rules={[{ required: true, message: 'Informe o nome' }]}
            style={{ flex: 1, minWidth: 220 }}
          >
            <Input placeholder="Nome da comunidade" />
          </Form.Item>
          <Button
            type="primary"
            htmlType="submit"
            icon={<PlusOutlined />}
            loading={create.isPending}
          >
            Adicionar comunidade
          </Button>
        </Form>
      </Card>
      <Table<Community>
        rowKey="id"
        loading={isLoading}
        dataSource={data}
        pagination={false}
        columns={[
          { title: 'Comunidade', dataIndex: 'name' },
          {
            title: 'Ativa',
            dataIndex: 'status',
            width: 100,
            render: (_, c) => (
              <Switch
                checked={c.status}
                loading={toggle.isPending && toggle.variables?.id === c.id}
                onChange={() => toggle.mutate(c)}
                aria-label={`Ativar ${c.name}`}
              />
            ),
          },
        ]}
      />
    </>
  );
}

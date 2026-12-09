import { useState } from 'react';
import { App, Button, Drawer, Form, Input, Select, Switch, Table, Tag } from 'antd';
import { EditOutlined, PlusOutlined } from '@ant-design/icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { PageHeader } from '../../components/PageHeader';
import { api, errorMessage } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { useActiveCommunities } from '../../lib/queries';
import { dateTime } from '../../lib/format';
import type { User } from '../../lib/types';

type FormValues = Omit<User, 'id' | 'updated_at'> & { password?: string };

export default function Users() {
  const [form] = Form.useForm<FormValues>();
  const { message } = App.useApp();
  const { session } = useAuth();
  const queryClient = useQueryClient();
  const { data: communities } = useActiveCommunities();
  const { data, isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: () => api.get<User[]>('users').then((r) => r.data),
  });
  const [editing, setEditing] = useState<User | null>(null);
  const [open, setOpen] = useState(false);
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['users'] });

  const save = useMutation({
    mutationFn: (v: FormValues) => {
      const body = {
        ...v,
        password: v.password || undefined,
        email: v.email || undefined,
        phone: v.phone || undefined,
      };
      return editing ? api.patch(`users/${editing.id}`, body) : api.post('users', body);
    },
    onSuccess: () => {
      message.success(editing ? 'Usuário atualizado' : 'Usuário cadastrado');
      setOpen(false);
      refresh();
    },
    onError: (e) => message.error(errorMessage(e)),
  });
  const toggle = useMutation({
    mutationFn: (u: User) => api.patch(`users/${u.id}`, { status: !u.status }),
    onSuccess: refresh,
    onError: (e) => message.error(errorMessage(e)),
  });

  const openForm = (u: User | null) => {
    setEditing(u);
    form.resetFields();
    form.setFieldsValue(u ?? { profile: 'usuario', status: true, community: session?.community });
    setOpen(true);
  };

  return (
    <>
      <PageHeader
        title="Usuários"
        description="Quem pode entrar no sistema. Usuários comuns veem e lançam apenas na própria comunidade."
        actions={
          <Button type="primary" icon={<PlusOutlined />} onClick={() => openForm(null)}>
            Cadastrar usuário
          </Button>
        }
      />
      <Table<User>
        rowKey="id"
        loading={isLoading}
        dataSource={data}
        pagination={false}
        scroll={{ x: 720 }}
        columns={[
          { title: 'Nome', dataIndex: 'name' },
          { title: 'Usuário', dataIndex: 'username' },
          {
            title: 'Perfil',
            dataIndex: 'profile',
            render: (v) =>
              v === 'administrador' ? <Tag color="purple">Administrador</Tag> : <Tag>Usuário</Tag>,
          },
          { title: 'Comunidade', dataIndex: 'community' },
          {
            title: 'Atualizado em',
            dataIndex: 'updated_at',
            render: (v) => dateTime(v),
            responsive: ['lg'],
          },
          {
            title: 'Ativo',
            dataIndex: 'status',
            width: 80,
            render: (_, u) => (
              <Switch
                checked={u.status}
                disabled={u.id === session?.sub}
                onChange={() => toggle.mutate(u)}
                aria-label="Ativar usuário"
              />
            ),
          },
          {
            key: 'edit',
            width: 56,
            render: (_, u) => (
              <Button
                icon={<EditOutlined />}
                aria-label="Editar usuário"
                onClick={() => openForm(u)}
              />
            ),
          },
        ]}
      />
      <Drawer
        title={editing ? 'Editar usuário' : 'Cadastrar usuário'}
        open={open}
        onClose={() => setOpen(false)}
        size={460}
        destroyOnHidden
        footer={
          <Button type="primary" block loading={save.isPending} onClick={() => form.submit()}>
            {editing ? 'Salvar alterações' : 'Cadastrar usuário'}
          </Button>
        }
      >
        <Form form={form} layout="vertical" onFinish={(v) => save.mutate(v)} requiredMark={false}>
          <Form.Item
            name="name"
            label="Nome completo"
            rules={[{ required: true, message: 'Informe o nome' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="username"
            label="Usuário (para entrar)"
            rules={[{ required: true, message: 'Informe o usuário' }]}
          >
            <Input autoComplete="off" />
          </Form.Item>
          <Form.Item
            name="password"
            label={editing ? 'Nova senha' : 'Senha'}
            extra={editing ? 'Deixe em branco para manter a senha atual.' : undefined}
            rules={[
              { required: !editing, message: 'Informe a senha' },
              { min: 6, message: 'Mínimo de 6 caracteres' },
            ]}
          >
            <Input.Password autoComplete="new-password" />
          </Form.Item>
          <Form.Item name="profile" label="Perfil" rules={[{ required: true }]}>
            <Select
              options={[
                { value: 'usuario', label: 'Usuário: lança dízimo e ofertório' },
                { value: 'administrador', label: 'Administrador: acesso completo' },
              ]}
            />
          </Form.Item>
          <Form.Item
            name="community"
            label="Comunidade"
            rules={[{ required: true, message: 'Escolha a comunidade' }]}
          >
            <Select options={communities.map((c) => ({ value: c.name, label: c.name }))} />
          </Form.Item>
          <Form.Item name="phone" label="Telefone">
            <Input inputMode="tel" />
          </Form.Item>
          <Form.Item
            name="email"
            label="E-mail"
            rules={[{ type: 'email', message: 'E-mail inválido' }]}
          >
            <Input inputMode="email" />
          </Form.Item>
        </Form>
      </Drawer>
    </>
  );
}

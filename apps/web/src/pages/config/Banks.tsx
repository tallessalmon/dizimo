import { useState } from 'react';
import { App, Button, Drawer, Form, Input, InputNumber, Switch, Table } from 'antd';
import { EditOutlined, PlusOutlined } from '@ant-design/icons';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { PageHeader } from '../../components/PageHeader';
import { api, errorMessage } from '../../lib/api';
import { useBanks } from '../../lib/queries';
import type { Bank } from '../../lib/types';

export default function Banks() {
  const [form] = Form.useForm<Bank>();
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const { data, isLoading } = useBanks();
  const [editing, setEditing] = useState<Bank | null>(null);
  const [open, setOpen] = useState(false);
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['banks'] });

  const save = useMutation({
    mutationFn: (v: Partial<Bank>) =>
      editing ? api.patch(`banks/${editing.id}`, v) : api.post('banks', v),
    onSuccess: () => {
      message.success(editing ? 'Conta atualizada' : 'Conta cadastrada');
      setOpen(false);
      refresh();
    },
    onError: (e) => message.error(errorMessage(e)),
  });
  const toggle = useMutation({
    mutationFn: (b: Bank) => api.patch(`banks/${b.id}`, { status: !b.status }),
    onSuccess: refresh,
    onError: (e) => message.error(errorMessage(e)),
  });

  const openForm = (b: Bank | null) => {
    setEditing(b);
    form.resetFields();
    if (b) form.setFieldsValue(b);
    setOpen(true);
  };

  return (
    <>
      <PageHeader
        title="Contas bancárias"
        description="Contas que recebem o dízimo por PIX. A chave e o nome do favorecido geram o QR Code no lançamento."
        actions={
          <Button type="primary" icon={<PlusOutlined />} onClick={() => openForm(null)}>
            Cadastrar conta
          </Button>
        }
      />
      <Table<Bank>
        rowKey="id"
        loading={isLoading}
        dataSource={data}
        pagination={false}
        scroll={{ x: 720 }}
        columns={[
          { title: 'Banco', dataIndex: 'bank_name', render: (v, b) => `${v} (${b.code})` },
          { title: 'Favorecido', dataIndex: 'owner_account_name' },
          { title: 'Agência e conta', key: 'acc', render: (_, b) => `${b.agency} / ${b.account}` },
          { title: 'Chave PIX', dataIndex: 'pix_key' },
          {
            title: 'Ativa',
            dataIndex: 'status',
            width: 80,
            render: (_, b) => (
              <Switch
                checked={b.status}
                onChange={() => toggle.mutate(b)}
                aria-label="Ativar conta"
              />
            ),
          },
          {
            key: 'edit',
            width: 56,
            render: (_, b) => (
              <Button
                icon={<EditOutlined />}
                aria-label="Editar conta"
                onClick={() => openForm(b)}
              />
            ),
          },
        ]}
      />
      <Drawer
        title={editing ? 'Editar conta' : 'Cadastrar conta'}
        open={open}
        onClose={() => setOpen(false)}
        size={460}
        destroyOnHidden
        footer={
          <Button type="primary" block loading={save.isPending} onClick={() => form.submit()}>
            {editing ? 'Salvar alterações' : 'Cadastrar conta'}
          </Button>
        }
      >
        <Form form={form} layout="vertical" onFinish={(v) => save.mutate(v)} requiredMark={false}>
          <Form.Item
            name="bank_name"
            label="Banco"
            rules={[{ required: true, message: 'Informe o banco' }]}
          >
            <Input placeholder="Ex.: Caixa Econômica" />
          </Form.Item>
          <Form.Item
            name="code"
            label="Código do banco"
            rules={[{ required: true, message: 'Informe o código' }]}
          >
            <InputNumber min={0} style={{ width: '100%' }} placeholder="104" />
          </Form.Item>
          <Form.Item
            name="owner_account_name"
            label="Nome do favorecido"
            extra="Como aparece no PIX (até 25 letras)."
            rules={[
              { required: true, message: 'Informe o favorecido' },
              { max: 25, message: 'Máximo de 25 caracteres' },
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="agency"
            label="Agência"
            rules={[{ required: true, message: 'Informe a agência' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="account"
            label="Conta"
            rules={[{ required: true, message: 'Informe a conta' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="pix_key"
            label="Chave PIX"
            rules={[{ required: true, message: 'Informe a chave PIX' }]}
          >
            <Input />
          </Form.Item>
        </Form>
      </Drawer>
    </>
  );
}

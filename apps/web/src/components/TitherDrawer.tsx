import { useEffect } from 'react';
import { App, Button, Col, DatePicker, Drawer, Form, Input, InputNumber, Row, Select } from 'antd';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import dayjs, { type Dayjs } from 'dayjs';
import { cpf as cpfValidator } from 'cpf-cnpj-validator';
import { api, errorMessage } from '../lib/api';
import { useActiveCommunities } from '../lib/queries';
import { useAuth } from '../lib/auth';
import type { Tither } from '../lib/types';

type FormValues = Omit<Tither, 'id' | 'birthday' | 'lastTithe'> & { birthday: Dayjs };

const onlyDigits = (v?: string | null) => (v ?? '').replace(/\D/g, '');

/** Cadastro e edição de dizimista. */
export function TitherDrawer({
  open,
  onClose,
  tither,
}: {
  open: boolean;
  onClose: () => void;
  tither?: Tither | null;
}) {
  const [form] = Form.useForm<FormValues>();
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const { session } = useAuth();
  const { data: communities } = useActiveCommunities();
  const editing = !!tither;

  useEffect(() => {
    if (!open) return;
    form.resetFields();
    if (tither) {
      form.setFieldsValue({
        ...tither,
        birthday: dayjs(tither.birthday),
        zip: tither.zip ?? undefined,
      } as FormValues);
    } else {
      form.setFieldsValue({
        community: session?.community,
        city: 'Sarzedo',
      } as Partial<FormValues>);
    }
  }, [open, tither, form, session?.community]);

  const save = useMutation({
    mutationFn: (v: FormValues) => {
      const body = {
        ...v,
        birthday: v.birthday.format('YYYY-MM-DD'),
        cpf: onlyDigits(v.cpf) || undefined,
        phone: onlyDigits(v.phone) || undefined,
        zip: v.zip ? String(v.zip) : undefined,
        email: v.email || undefined,
      };
      return editing ? api.patch(`tithers/${tither!.id}`, body) : api.post('tithers', body);
    },
    onSuccess: () => {
      message.success(editing ? 'Dados do dizimista salvos' : 'Dizimista cadastrado');
      queryClient.invalidateQueries({ queryKey: ['tithers'] });
      queryClient.invalidateQueries({ queryKey: ['birthdays'] });
      onClose();
    },
    onError: (e) => message.error(errorMessage(e)),
  });

  return (
    <Drawer
      title={editing ? 'Editar dizimista' : 'Cadastrar dizimista'}
      open={open}
      onClose={onClose}
      size={620}
      destroyOnHidden
      footer={
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <Button onClick={onClose}>Cancelar</Button>
          <Button type="primary" loading={save.isPending} onClick={() => form.submit()}>
            {editing ? 'Salvar alterações' : 'Cadastrar dizimista'}
          </Button>
        </div>
      }
    >
      <Form form={form} layout="vertical" onFinish={(v) => save.mutate(v)} requiredMark="optional">
        <Form.Item
          name="fullName"
          label="Nome completo"
          rules={[{ required: true, message: 'Informe o nome' }]}
        >
          <Input autoFocus style={{ textTransform: 'uppercase' }} />
        </Form.Item>
        <Row gutter={12}>
          <Col xs={24} sm={12}>
            <Form.Item
              name="birthday"
              label="Data de nascimento"
              rules={[{ required: true, message: 'Informe a data' }]}
            >
              <DatePicker
                format="DD/MM/YYYY"
                style={{ width: '100%' }}
                disabledDate={(d) => d.isAfter(dayjs())}
              />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item name="gender" label="Sexo">
              <Select
                allowClear
                options={[
                  { value: 'Feminino', label: 'Feminino' },
                  { value: 'Masculino', label: 'Masculino' },
                ]}
              />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item
              name="cpf"
              label="CPF"
              rules={[
                {
                  validator: (_, v) =>
                    !v || cpfValidator.isValid(onlyDigits(v))
                      ? Promise.resolve()
                      : Promise.reject(new Error('CPF inválido')),
                },
              ]}
            >
              <Input inputMode="numeric" maxLength={14} placeholder="000.000.000-00" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item
              name="phone"
              label="Celular (WhatsApp)"
              rules={[
                {
                  validator: (_, v) =>
                    !v || [10, 11].includes(onlyDigits(v).length)
                      ? Promise.resolve()
                      : Promise.reject(new Error('Use DDD + número')),
                },
              ]}
            >
              <Input inputMode="tel" placeholder="(31) 99999-9999" />
            </Form.Item>
          </Col>
        </Row>
        <Form.Item
          name="email"
          label="E-mail"
          rules={[{ type: 'email', message: 'E-mail inválido' }]}
        >
          <Input inputMode="email" />
        </Form.Item>
        <Form.Item
          name="community"
          label="Comunidade"
          rules={[{ required: true, message: 'Escolha a comunidade' }]}
        >
          <Select options={communities.map((c) => ({ value: c.name, label: c.name }))} />
        </Form.Item>
        <Row gutter={12}>
          <Col xs={18}>
            <Form.Item
              name="address"
              label="Rua"
              rules={[{ required: true, message: 'Informe a rua' }]}
            >
              <Input />
            </Form.Item>
          </Col>
          <Col xs={6}>
            <Form.Item name="number" label="Número" rules={[{ required: true, message: 'Nº' }]}>
              <InputNumber min={0} style={{ width: '100%' }} />
            </Form.Item>
          </Col>
          <Col xs={24} sm={10}>
            <Form.Item
              name="district"
              label="Bairro"
              rules={[{ required: true, message: 'Informe o bairro' }]}
            >
              <Input />
            </Form.Item>
          </Col>
          <Col xs={14} sm={8}>
            <Form.Item
              name="city"
              label="Cidade"
              rules={[{ required: true, message: 'Informe a cidade' }]}
            >
              <Input />
            </Form.Item>
          </Col>
          <Col xs={10} sm={6}>
            <Form.Item name="zip" label="CEP">
              <Input inputMode="numeric" placeholder="32450-000" />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Drawer>
  );
}

import { useEffect } from 'react';
import {
  App,
  Button,
  DatePicker,
  Drawer,
  Form,
  Input,
  QRCode,
  Radio,
  Select,
  Typography,
} from 'antd';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import dayjs, { type Dayjs } from 'dayjs';
import { api, errorMessage } from '../lib/api';
import { useBanks, useTithers } from '../lib/queries';
import { useSettings } from '../lib/settings';
import { money, normalize, parseMoney } from '../lib/format';
import { pixPayload } from '../lib/pix';
import type { PaymentMode, Tither } from '../lib/types';

interface FormValues {
  tither_id: number;
  date: Dayjs;
  value: string;
  mode_pay: PaymentMode;
  bank_id?: number;
}

/** Lançamento de dízimo — usado no atalho do topo e na lista de dizimistas. */
export function TitheDrawer({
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
  const settings = useSettings();
  const { data: tithers = [], isLoading: loadingTithers } = useTithers();
  const { data: banks = [] } = useBanks();
  const activeBanks = banks.filter((b) => b.status);
  const values = Form.useWatch([], form);
  const mode: PaymentMode = values?.mode_pay ?? 'dinheiro';
  const bank = activeBanks.find((b) => b.id === values?.bank_id);
  const amount = values?.value ? parseMoney(values.value) : 0;

  const pix =
    mode === 'pix' && bank && amount > 0
      ? pixPayload({
          key: bank.pix_key,
          name: bank.owner_account_name,
          city: settings.parishCity,
          amount,
          description: `Dizimo ${dayjs(values?.date).format('MM/YYYY')}`,
        })
      : null;

  useEffect(() => {
    if (open) {
      form.resetFields();
      form.setFieldsValue({ tither_id: tither?.id, date: dayjs(), mode_pay: 'dinheiro' });
    }
  }, [open, tither, form]);

  const save = useMutation({
    mutationFn: (v: FormValues) =>
      api.post('tithes', {
        tither_id: v.tither_id,
        date: v.date.format('YYYY-MM-01'),
        value: parseMoney(v.value),
        mode_pay: v.mode_pay,
        bank_id: v.mode_pay === 'pix' ? v.bank_id : undefined,
      }),
    onSuccess: (_r, v) => {
      const name = tithers.find((t) => t.id === v.tither_id)?.fullName ?? 'dizimista';
      message.success(
        `Dízimo de ${money(parseMoney(v.value))} lançado para ${name}. Deus abençoe a devolução 🙏`,
      );
      queryClient.invalidateQueries({ queryKey: ['tithers'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['tithes'] });
      onClose();
    },
    onError: (e) => message.error(errorMessage(e)),
  });

  return (
    <Drawer
      title={tither ? `Lançar dízimo — ${tither.fullName}` : 'Lançar dízimo'}
      open={open}
      onClose={onClose}
      size={440}
      destroyOnHidden
      footer={
        <Button
          type="primary"
          block
          size="large"
          loading={save.isPending}
          onClick={() => form.submit()}
        >
          Lançar dízimo
        </Button>
      }
    >
      <Form form={form} layout="vertical" onFinish={(v) => save.mutate(v)} requiredMark={false}>
        <Form.Item
          name="tither_id"
          label="Dizimista"
          rules={[{ required: true, message: 'Escolha o dizimista' }]}
          hidden={!!tither}
        >
          <Select
            showSearch
            loading={loadingTithers}
            placeholder="Digite o nome"
            options={tithers.map((t) => ({ value: t.id, label: t.fullName }))}
            filterOption={(input, option) =>
              normalize(String(option?.label)).includes(normalize(input))
            }
          />
        </Form.Item>
        <Form.Item
          name="date"
          label="Mês de referência"
          rules={[{ required: true, message: 'Informe o mês' }]}
        >
          <DatePicker
            picker="month"
            format="MMMM [de] YYYY"
            style={{ width: '100%' }}
            allowClear={false}
          />
        </Form.Item>
        <Form.Item
          name="value"
          label="Valor"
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
        <Form.Item name="mode_pay" label="Forma de devolução">
          <Radio.Group
            optionType="button"
            buttonStyle="solid"
            options={[
              { value: 'dinheiro', label: 'Dinheiro' },
              { value: 'pix', label: 'PIX' },
            ]}
          />
        </Form.Item>
        {mode === 'pix' && (
          <Form.Item
            name="bank_id"
            label="Conta que recebeu o PIX"
            rules={[{ required: true, message: 'Escolha a conta' }]}
          >
            <Select
              placeholder="Escolha a conta"
              options={activeBanks.map((b) => ({
                value: b.id,
                label: `${b.bank_name} — ${b.owner_account_name}`,
              }))}
            />
          </Form.Item>
        )}
        {pix && (
          <div className="pix-box">
            <QRCode value={pix} size={200} style={{ margin: '0 auto 10px' }} />
            <Typography.Paragraph type="secondary" style={{ marginBottom: 6 }}>
              Mostre o QR Code ou envie o código abaixo para o dizimista pagar {money(amount)}.
            </Typography.Paragraph>
            <Typography.Paragraph
              copyable={{ text: pix, tooltips: ['Copiar PIX', 'Copiado!'] }}
              style={{ marginBottom: 0 }}
            >
              PIX copia e cola
            </Typography.Paragraph>
          </div>
        )}
      </Form>
    </Drawer>
  );
}

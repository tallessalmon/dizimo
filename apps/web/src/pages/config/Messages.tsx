import { useState } from 'react';
import { Link } from 'react-router';
import {
  Alert,
  App,
  Button,
  Card,
  Col,
  Drawer,
  Empty,
  Form,
  Input,
  Row,
  Select,
  Space,
  Tag,
  Typography,
  Upload,
  type UploadFile,
} from 'antd';
import { PictureOutlined, SendOutlined } from '@ant-design/icons';
import ImgCrop from 'antd-img-crop';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { PageHeader } from '../../components/PageHeader';
import { api, errorMessage } from '../../lib/api';
import { useActiveCommunities } from '../../lib/queries';
import { useSettings } from '../../lib/settings';
import { dateTime } from '../../lib/format';
import type { Message } from '../../lib/types';

const groups = (m: Message): string[] => {
  try {
    return JSON.parse(m.abrangence);
  } catch {
    return [];
  }
};

export default function Messages() {
  const [form] = Form.useForm<{ message: string; group: string[] }>();
  const { message: toast } = App.useApp();
  const { imageBaseUrl } = useSettings();
  const queryClient = useQueryClient();
  const { data: communities } = useActiveCommunities();
  const { data = [], isLoading } = useQuery({
    queryKey: ['messages'],
    queryFn: () => api.get<Message[]>('messages').then((r) => r.data),
  });
  const { data: wa } = useQuery({
    queryKey: ['whatsapp'],
    queryFn: () =>
      api.get<{ enabled: boolean; status: string }>('whatsapp/status').then((r) => r.data),
  });
  const [composeOpen, setComposeOpen] = useState(false);
  const [selected, setSelected] = useState<Message | null>(null);
  const [files, setFiles] = useState<UploadFile[]>([]);
  const [imageKey, setImageKey] = useState<string>();

  const send = useMutation({
    mutationFn: (v: { message: string; group: string[] }) =>
      api
        .post<{ recipients: number; whatsappReady: boolean }>('messages', { ...v, image: imageKey })
        .then((r) => r.data),
    onSuccess: (r) => {
      toast.success(
        r.whatsappReady
          ? `Mensagem salva. Enviando para ${r.recipients} dizimistas pelo WhatsApp.`
          : 'Mensagem salva, mas o WhatsApp não está conectado: nada foi enviado.',
        6,
      );
      setComposeOpen(false);
      form.resetFields();
      setFiles([]);
      setImageKey(undefined);
      queryClient.invalidateQueries({ queryKey: ['messages'] });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const whatsappReady = wa?.status === 'ready';

  return (
    <>
      <PageHeader
        title="Mensagens"
        description="Informativos enviados pelo WhatsApp para os dizimistas das comunidades escolhidas."
        actions={
          <Button type="primary" icon={<SendOutlined />} onClick={() => setComposeOpen(true)}>
            Nova mensagem
          </Button>
        }
      />
      {wa && !whatsappReady && (
        <Alert
          showIcon
          type="warning"
          style={{ marginBottom: 16 }}
          title="O WhatsApp não está conectado"
          description={
            <>
              As mensagens serão salvas, mas não enviadas.{' '}
              <Link to="/config/whatsapp">Conectar o WhatsApp</Link>
            </>
          }
        />
      )}
      {!isLoading && data.length === 0 ? (
        <Card variant="borderless">
          <Empty description="Nenhuma mensagem enviada ainda">
            <Button type="primary" onClick={() => setComposeOpen(true)}>
              Escrever a primeira mensagem
            </Button>
          </Empty>
        </Card>
      ) : (
        <Row gutter={[16, 16]}>
          {data.map((m) => (
            <Col xs={24} sm={12} lg={8} xl={6} key={m.id}>
              <Card
                hoverable
                className="message-card"
                variant="borderless"
                onClick={() => setSelected(m)}
                cover={
                  m.image ? <img alt="" src={imageBaseUrl + m.image} loading="lazy" /> : undefined
                }
              >
                <Typography.Paragraph ellipsis={{ rows: 3 }} style={{ marginBottom: 10 }}>
                  {m.message}
                </Typography.Paragraph>
                <Space size={[4, 4]} wrap>
                  {groups(m).map((g) => (
                    <Tag key={g}>{g}</Tag>
                  ))}
                </Space>
                <Typography.Text
                  type="secondary"
                  style={{ display: 'block', marginTop: 8, fontSize: 13 }}
                >
                  {dateTime(m.created_at)}, por {m.user?.name}
                </Typography.Text>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      <Drawer
        title="Mensagem enviada"
        open={!!selected}
        onClose={() => setSelected(null)}
        size={480}
      >
        {selected && (
          <>
            {selected.image && (
              <img
                src={imageBaseUrl + selected.image}
                alt=""
                style={{ width: '100%', borderRadius: 12, marginBottom: 16 }}
              />
            )}
            <div className="message-text">{selected.message}</div>
            <div style={{ marginTop: 16 }}>
              {groups(selected).map((g) => (
                <Tag key={g}>{g}</Tag>
              ))}
            </div>
            <Typography.Paragraph type="secondary" style={{ marginTop: 16 }}>
              Enviada em {dateTime(selected.created_at)} por {selected.user?.name}.
            </Typography.Paragraph>
          </>
        )}
      </Drawer>

      <Drawer
        title="Nova mensagem"
        open={composeOpen}
        onClose={() => setComposeOpen(false)}
        size={520}
        footer={
          <Button
            type="primary"
            block
            icon={<SendOutlined />}
            loading={send.isPending}
            onClick={() => form.submit()}
          >
            {whatsappReady ? 'Enviar mensagem' : 'Salvar mensagem'}
          </Button>
        }
      >
        <Form form={form} layout="vertical" onFinish={(v) => send.mutate(v)} requiredMark={false}>
          <Form.Item label="Imagem (opcional)">
            <ImgCrop
              rotationSlider
              aspectSlider
              showReset
              modalTitle="Ajustar imagem"
              modalOk="Usar imagem"
              modalCancel="Cancelar"
              resetText="Desfazer"
            >
              <Upload
                listType="picture-card"
                accept="image/jpeg,image/png,image/webp"
                fileList={files}
                maxCount={1}
                onRemove={() => {
                  setFiles([]);
                  setImageKey(undefined);
                }}
                customRequest={async ({ file, onSuccess, onError }) => {
                  const body = new FormData();
                  body.append('file', file as Blob);
                  try {
                    const { data } = await api.post<{ key: string; url: string }>(
                      'uploads/image',
                      body,
                    );
                    setImageKey(data.key);
                    setFiles([{ uid: data.key, name: data.key, status: 'done', url: data.url }]);
                    onSuccess?.(data);
                  } catch (e) {
                    toast.error(errorMessage(e, 'Não foi possível enviar a imagem'));
                    setFiles([]);
                    onError?.(e as Error);
                  }
                }}
                onChange={({ fileList }) => setFiles(fileList)}
              >
                {files.length === 0 && (
                  <div>
                    <PictureOutlined style={{ fontSize: 22 }} />
                    <div style={{ marginTop: 6 }}>Escolher</div>
                  </div>
                )}
              </Upload>
            </ImgCrop>
          </Form.Item>
          <Form.Item
            name="group"
            label="Enviar para as comunidades"
            rules={[{ required: true, message: 'Escolha ao menos uma comunidade' }]}
            extra={
              <Button
                type="link"
                size="small"
                style={{ padding: 0 }}
                onClick={() =>
                  form.setFieldValue(
                    'group',
                    communities.map((c) => c.name),
                  )
                }
              >
                Selecionar todas
              </Button>
            }
          >
            <Select
              mode="multiple"
              options={communities.map((c) => ({ value: c.name, label: c.name }))}
            />
          </Form.Item>
          <Form.Item
            name="message"
            label="Mensagem"
            extra="Escreva %nome% para incluir o primeiro nome de cada dizimista."
            rules={[{ required: true, message: 'Escreva a mensagem' }]}
          >
            <Input.TextArea rows={8} showCount maxLength={4000} placeholder="Olá %nome%, ..." />
          </Form.Item>
        </Form>
      </Drawer>
    </>
  );
}

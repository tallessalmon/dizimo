import { Alert, App, Button, Card, QRCode, Result, Spin, Typography } from 'antd';
import { ReloadOutlined, WhatsAppOutlined } from '@ant-design/icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { PageHeader } from '../../components/PageHeader';
import { api, errorMessage } from '../../lib/api';

interface Status {
  enabled: boolean;
  status: 'disabled' | 'starting' | 'qr' | 'ready' | 'disconnected';
  qr: string | null;
}

export default function Whatsapp() {
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['whatsapp'],
    queryFn: () => api.get<Status>('whatsapp/status').then((r) => r.data),
    // Atualiza sozinho enquanto espera a leitura do QR
    refetchInterval: (q) =>
      q.state.data && ['starting', 'qr'].includes(q.state.data.status) ? 3000 : false,
  });
  const restart = useMutation({
    mutationFn: () => api.post<Status>('whatsapp/restart'),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['whatsapp'] }),
    onError: (e) => message.error(errorMessage(e)),
  });

  const body = () => {
    if (isLoading || !data) return <Spin />;
    if (!data.enabled) {
      return (
        <Result
          icon={<WhatsAppOutlined style={{ color: '#9b9b9b' }} />}
          title="Envio pelo WhatsApp desligado"
          subTitle="Para ligar, defina WHATSAPP_ENABLED=true nas variáveis do servidor e reinicie o sistema."
        />
      );
    }
    switch (data.status) {
      case 'ready':
        return (
          <Result
            status="success"
            title="WhatsApp conectado"
            subTitle="Os aniversários são enviados todo dia ao meio-dia, e os informativos na hora do envio."
          />
        );
      case 'qr':
        return (
          <div style={{ textAlign: 'center' }}>
            <QRCode value={data.qr ?? ''} size={260} style={{ margin: '0 auto 16px' }} />
            <Typography.Paragraph style={{ maxWidth: 420, margin: '0 auto' }}>
              No celular da paróquia, abra o WhatsApp, toque em <b>Aparelhos conectados</b>, depois
              em <b>Conectar um aparelho</b>, e aponte a câmera para o código.
            </Typography.Paragraph>
          </div>
        );
      case 'starting':
        return (
          <Result
            icon={<Spin size="large" />}
            title="Iniciando o WhatsApp"
            subTitle="Isso pode levar até um minuto."
          />
        );
      default:
        return (
          <Result
            status="warning"
            title="WhatsApp desconectado"
            subTitle="Clique em Reconectar para gerar um novo QR Code."
          />
        );
    }
  };

  return (
    <>
      <PageHeader
        title="WhatsApp"
        description="Conexão usada para enviar os cartões de aniversário e os informativos."
        actions={
          data?.enabled && (
            <Button
              icon={<ReloadOutlined />}
              loading={restart.isPending}
              onClick={() => restart.mutate()}
            >
              Reconectar
            </Button>
          )
        }
      />
      <Card variant="borderless">{body()}</Card>
      <Alert
        style={{ marginTop: 16 }}
        type="info"
        showIcon
        title="Use um número exclusivo da paróquia"
        description="O envio automático usa o WhatsApp Web. Mensagens em massa podem levar ao bloqueio do número, por isso há um intervalo entre os envios."
      />
    </>
  );
}

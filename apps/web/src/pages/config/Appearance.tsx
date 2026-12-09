import { useState } from 'react';
import {
  App,
  Button,
  Card,
  Col,
  ColorPicker,
  ConfigProvider,
  Form,
  Layout,
  Menu,
  Row,
  Typography,
} from 'antd';
import { HeartOutlined, HomeOutlined, TeamOutlined } from '@ant-design/icons';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { Color } from 'antd/es/color-picker';
import { PageHeader } from '../../components/PageHeader';
import { api, errorMessage } from '../../lib/api';
import { useSettings } from '../../lib/settings';
import { antTheme } from '../../lib/theme';
import type { Theme } from '../../lib/types';

const FIELDS: { name: keyof Theme; label: string; help: string }[] = [
  { name: 'primary', label: 'Cor principal', help: 'Botões, links e destaques' },
  { name: 'secundary', label: 'Fundo do logotipo', help: 'Atrás do brasão da paróquia' },
  { name: 'siderBg', label: 'Fundo do menu', help: 'Barra lateral' },
  { name: 'darkItemBg', label: 'Itens do menu', help: 'Fundo de cada item' },
  { name: 'darkSubMenuItemBg', label: 'Submenus', help: 'Relatórios e Configurações abertos' },
  { name: 'subMenuItemBg', label: 'Submenu (claro)', help: 'Usado no menu em modo claro' },
];

const toHex = (c: Color | string) => (typeof c === 'string' ? c : c.toHexString());

export default function Appearance() {
  const settings = useSettings();
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const [theme, setTheme] = useState<Theme>(settings.theme);

  const save = useMutation({
    mutationFn: () => api.post('theme', theme),
    onSuccess: () => {
      message.success('Aparência salva para todos os usuários');
      queryClient.invalidateQueries({ queryKey: ['settings'] });
    },
    onError: (e) => message.error(errorMessage(e)),
  });

  return (
    <>
      <PageHeader
        title="Aparência"
        description="Cores do sistema. A mudança vale para todos os usuários assim que for salva."
      />
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card variant="borderless">
            <Form layout="vertical">
              <Row gutter={16}>
                {FIELDS.map((f) => (
                  <Col xs={24} sm={12} key={f.name}>
                    <Form.Item label={f.label} extra={f.help}>
                      <ColorPicker
                        showText
                        value={theme[f.name]}
                        onChangeComplete={(c) => setTheme((t) => ({ ...t, [f.name]: toHex(c) }))}
                        disabledAlpha
                      />
                    </Form.Item>
                  </Col>
                ))}
              </Row>
              <div style={{ display: 'flex', gap: 8 }}>
                <Button type="primary" loading={save.isPending} onClick={() => save.mutate()}>
                  Salvar aparência
                </Button>
                <Button onClick={() => setTheme(settings.theme)}>Desfazer alterações</Button>
              </div>
            </Form>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card variant="borderless" title="Prévia">
            <ConfigProvider theme={antTheme(theme)}>
              <Layout style={{ borderRadius: 12, overflow: 'hidden', minHeight: 260 }}>
                <Layout.Sider width={180}>
                  <div className="app-brand">
                    <img src="/logo.jpg" alt="" style={{ background: theme.secundary }} />
                    <div>
                      <strong>Dízimo</strong>
                    </div>
                  </div>
                  <Menu
                    theme="dark"
                    mode="inline"
                    selectedKeys={['1']}
                    defaultOpenKeys={['sub']}
                    items={[
                      { key: '1', icon: <HomeOutlined />, label: 'Início' },
                      {
                        key: 'sub',
                        icon: <TeamOutlined />,
                        label: 'Relatórios',
                        children: [{ key: '3', label: 'Dízimo' }],
                      },
                    ]}
                  />
                </Layout.Sider>
                <Layout.Content style={{ padding: 20 }}>
                  <Typography.Title level={4} style={{ marginTop: 0 }}>
                    Dizimistas
                  </Typography.Title>
                  <Typography.Paragraph>
                    Um <a>link de exemplo</a> no texto.
                  </Typography.Paragraph>
                  <Button type="primary" icon={<HeartOutlined />}>
                    Lançar dízimo
                  </Button>
                </Layout.Content>
              </Layout>
            </ConfigProvider>
          </Card>
        </Col>
      </Row>
    </>
  );
}

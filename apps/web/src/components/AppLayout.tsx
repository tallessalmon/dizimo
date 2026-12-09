import { useMemo, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router';
import {
  Avatar,
  Button,
  Drawer,
  Dropdown,
  Grid,
  Layout,
  Menu,
  Typography,
  type MenuProps,
} from 'antd';
import {
  BankOutlined,
  BarChartOutlined,
  BgColorsOutlined,
  FileTextOutlined,
  HeartOutlined,
  HomeOutlined,
  LogoutOutlined,
  MenuOutlined,
  MessageOutlined,
  SettingOutlined,
  TeamOutlined,
  UserOutlined,
  WhatsAppOutlined,
  GiftOutlined,
  ApartmentOutlined,
} from '@ant-design/icons';
import { useAuth } from '../lib/auth';
import { useSettings } from '../lib/settings';
import { TitheDrawer } from './TitheDrawer';

type Item = Required<MenuProps>['items'][number];

/** Grupos do menu exclusivos para administradores. */
const ADMIN_KEYS = new Set(['config']);

const ITEMS: Item[] = [
  { key: '/', icon: <HomeOutlined />, label: 'Início' },
  { key: '/dizimistas', icon: <TeamOutlined />, label: 'Dizimistas' },
  { key: '/ofertorio', icon: <GiftOutlined />, label: 'Ofertório' },
  {
    key: 'relatorios',
    icon: <BarChartOutlined />,
    label: 'Relatórios',
    children: [
      { key: '/relatorios/dizimo', icon: <FileTextOutlined />, label: 'Dízimo' },
      { key: '/relatorios/ofertorio', icon: <FileTextOutlined />, label: 'Ofertório' },
    ],
  },
  {
    key: 'config',
    icon: <SettingOutlined />,
    label: 'Configurações',
    children: [
      { key: '/config/comunidades', icon: <ApartmentOutlined />, label: 'Comunidades' },
      { key: '/config/bancos', icon: <BankOutlined />, label: 'Contas bancárias' },
      { key: '/config/usuarios', icon: <UserOutlined />, label: 'Usuários' },
      { key: '/config/mensagens', icon: <MessageOutlined />, label: 'Mensagens' },
      { key: '/config/whatsapp', icon: <WhatsAppOutlined />, label: 'WhatsApp' },
      { key: '/config/tema', icon: <BgColorsOutlined />, label: 'Aparência' },
    ],
  },
];

export function AppLayout() {
  const { session, isAdmin, logout } = useAuth();
  const settings = useSettings();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const screens = Grid.useBreakpoint();
  const isMobile = !screens.lg;
  const [menuOpen, setMenuOpen] = useState(false);
  const [titheOpen, setTitheOpen] = useState(false);

  const items = useMemo(
    () => ITEMS.filter((i) => isAdmin || !ADMIN_KEYS.has(String(i?.key))),
    [isAdmin],
  );
  const openKeys = pathname.startsWith('/relatorios')
    ? ['relatorios']
    : pathname.startsWith('/config')
      ? ['config']
      : [];

  const menu = (
    <>
      <Link to="/" className="app-brand" onClick={() => setMenuOpen(false)}>
        <img src="/logo.jpg" alt="" style={{ background: settings.theme.secundary }} />
        <div>
          <strong>Dízimo</strong>
          <span>{settings.parishName}</span>
        </div>
      </Link>
      <Menu
        theme="dark"
        mode="inline"
        selectedKeys={[pathname]}
        defaultOpenKeys={openKeys}
        items={items}
        onClick={({ key }) => {
          navigate(key);
          setMenuOpen(false);
        }}
      />
    </>
  );

  return (
    <Layout style={{ minHeight: '100vh' }}>
      {isMobile ? (
        <Drawer
          placement="left"
          open={menuOpen}
          onClose={() => setMenuOpen(false)}
          size={280}
          closable={false}
          styles={{ body: { padding: 0, background: settings.theme.siderBg } }}
        >
          {menu}
        </Drawer>
      ) : (
        <Layout.Sider width={252} className="app-sider">
          {menu}
        </Layout.Sider>
      )}
      <Layout>
        <Layout.Header className="app-header">
          {isMobile && (
            <Button
              type="text"
              icon={<MenuOutlined />}
              aria-label="Abrir menu"
              onClick={() => setMenuOpen(true)}
            />
          )}
          <div className="spacer" />
          <Button type="primary" icon={<HeartOutlined />} onClick={() => setTitheOpen(true)}>
            {isMobile ? 'Dízimo' : 'Lançar dízimo'}
          </Button>
          <Dropdown
            trigger={['click']}
            menu={{
              items: [
                {
                  key: 'who',
                  disabled: true,
                  label: (
                    <div>
                      <Typography.Text strong>{session?.name}</Typography.Text>
                      <br />
                      <Typography.Text type="secondary">
                        {isAdmin ? 'Administrador' : 'Usuário'}, comunidade {session?.community}
                      </Typography.Text>
                    </div>
                  ),
                },
                { type: 'divider' },
                {
                  key: 'logout',
                  icon: <LogoutOutlined />,
                  danger: true,
                  label: 'Sair',
                  onClick: logout,
                },
              ],
            }}
          >
            <Button type="text" aria-label="Minha conta" style={{ paddingInline: 4 }}>
              <Avatar style={{ background: settings.theme.primary }}>
                {session?.name?.charAt(0)}
              </Avatar>
            </Button>
          </Dropdown>
        </Layout.Header>
        <Layout.Content>
          <div className="app-content">
            <Outlet />
          </div>
        </Layout.Content>
        <Layout.Footer className="app-footer">
          {settings.parishName}. Sistema desenvolvido por Talles Salmon, versão 2.0
        </Layout.Footer>
      </Layout>
      <TitheDrawer open={titheOpen} onClose={() => setTitheOpen(false)} />
    </Layout>
  );
}

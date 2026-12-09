import { lazy, Suspense, type ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router';
import { Result, Button, Spin } from 'antd';
import { AuthProvider, useAuth } from './lib/auth';
import { SettingsProvider } from './lib/settings';
import { AppLayout } from './components/AppLayout';
import Login from './pages/Login';

const Home = lazy(() => import('./pages/Home'));
const Tithers = lazy(() => import('./pages/Tithers'));
const Offertory = lazy(() => import('./pages/Offertory'));
const TitheReport = lazy(() => import('./pages/relatorios/TitheReport'));
const OffertoryReport = lazy(() => import('./pages/relatorios/OffertoryReport'));
const Communities = lazy(() => import('./pages/config/Communities'));
const Banks = lazy(() => import('./pages/config/Banks'));
const Users = lazy(() => import('./pages/config/Users'));
const Messages = lazy(() => import('./pages/config/Messages'));
const Whatsapp = lazy(() => import('./pages/config/Whatsapp'));
const Appearance = lazy(() => import('./pages/config/Appearance'));

function RequireAuth({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const location = useLocation();
  if (!session) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
}

function AdminOnly({ children }: { children: ReactNode }) {
  const { isAdmin } = useAuth();
  if (!isAdmin) {
    return (
      <Result
        status="403"
        title="Acesso restrito"
        subTitle="Esta área é só para administradores."
      />
    );
  }
  return children;
}

function NotFound() {
  return (
    <Result
      status="404"
      title="Página não encontrada"
      subTitle="O endereço pode ter mudado. Use o menu para continuar."
      extra={
        <Button type="primary" href="/">
          Ir para o início
        </Button>
      }
    />
  );
}

const loading = (
  <div style={{ padding: 80, textAlign: 'center' }}>
    <Spin />
  </div>
);

export default function App() {
  return (
    <BrowserRouter>
      <SettingsProvider>
        <AuthProvider>
          <Suspense fallback={loading}>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route
                element={
                  <RequireAuth>
                    <AppLayout />
                  </RequireAuth>
                }
              >
                <Route index element={<Home />} />
                <Route path="dizimistas" element={<Tithers />} />
                <Route path="ofertorio" element={<Offertory />} />
                <Route path="relatorios/dizimo" element={<TitheReport />} />
                <Route path="relatorios/ofertorio" element={<OffertoryReport />} />
                <Route
                  path="config/comunidades"
                  element={
                    <AdminOnly>
                      <Communities />
                    </AdminOnly>
                  }
                />
                <Route
                  path="config/bancos"
                  element={
                    <AdminOnly>
                      <Banks />
                    </AdminOnly>
                  }
                />
                <Route
                  path="config/usuarios"
                  element={
                    <AdminOnly>
                      <Users />
                    </AdminOnly>
                  }
                />
                <Route
                  path="config/mensagens"
                  element={
                    <AdminOnly>
                      <Messages />
                    </AdminOnly>
                  }
                />
                <Route
                  path="config/whatsapp"
                  element={
                    <AdminOnly>
                      <Whatsapp />
                    </AdminOnly>
                  }
                />
                <Route
                  path="config/tema"
                  element={
                    <AdminOnly>
                      <Appearance />
                    </AdminOnly>
                  }
                />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </Suspense>
        </AuthProvider>
      </SettingsProvider>
    </BrowserRouter>
  );
}

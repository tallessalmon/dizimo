import { useState } from 'react';
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router';
import { Alert, Button, Form, Input } from 'antd';
import { LockOutlined, UserOutlined } from '@ant-design/icons';
import { useAuth } from '../lib/auth';
import { useSettings } from '../lib/settings';
import { errorMessage } from '../lib/api';

export default function Login() {
  const { session, login } = useAuth();
  const settings = useSettings();
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (session) return <Navigate to="/" replace />;

  const onFinish = async (v: { username: string; password: string }) => {
    setLoading(true);
    setError(null);
    try {
      await login(v.username, v.password);
      navigate((location.state as { from?: string })?.from ?? '/', { replace: true });
    } catch (e) {
      setError(errorMessage(e, 'Usuário ou senha inválidos'));
    } finally {
      setLoading(false);
    }
  };

  const t = settings.theme;
  return (
    <main className="login">
      <section
        className="login-art"
        style={{ background: `linear-gradient(160deg, ${t.primary} 0%, ${t.siderBg} 100%)` }}
        aria-hidden
      >
        <img
          src="/logo.jpg"
          alt=""
          style={{ width: 64, height: 64, borderRadius: '50%', background: t.secundary }}
        />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <h2>Cada devolução sustenta a nossa comunidade.</h2>
          <p>{settings.parishName}</p>
        </div>
        <img className="saint" src="/santa-rosa.png" alt="" />
      </section>

      <section className="login-form">
        <div>
          <h1>Entrar</h1>
          <p className="hint">Use o usuário e a senha cadastrados pela secretaria.</p>
          {params.get('expirou') && !error && (
            <Alert
              type="info"
              showIcon
              title="Sua sessão terminou. Entre novamente."
              style={{ marginBottom: 16 }}
            />
          )}
          {error && <Alert type="error" showIcon title={error} style={{ marginBottom: 16 }} />}
          <Form layout="vertical" size="large" onFinish={onFinish} requiredMark={false}>
            <Form.Item
              name="username"
              label="Usuário"
              rules={[{ required: true, message: 'Informe o usuário' }]}
            >
              <Input prefix={<UserOutlined />} autoComplete="username" autoFocus />
            </Form.Item>
            <Form.Item
              name="password"
              label="Senha"
              rules={[{ required: true, message: 'Informe a senha' }]}
            >
              <Input.Password prefix={<LockOutlined />} autoComplete="current-password" />
            </Form.Item>
            <Button type="primary" htmlType="submit" block loading={loading}>
              Entrar
            </Button>
          </Form>
        </div>
      </section>
    </main>
  );
}

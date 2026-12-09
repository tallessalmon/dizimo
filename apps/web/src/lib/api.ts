import axios, { AxiosError } from 'axios';

export const TOKEN_KEY = 'dizimo.token';

export const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (error: AxiosError) => {
    const isLogin = error.config?.url?.includes('auth/login');
    if (error.response?.status === 401 && !isLogin) {
      localStorage.removeItem(TOKEN_KEY);
      window.location.assign('/login?expirou=1');
    }
    return Promise.reject(error);
  },
);

/** Mensagem legível de um erro da API (as validações vêm como lista). */
export function errorMessage(
  error: unknown,
  fallback = 'Não foi possível concluir. Tente novamente.',
) {
  if (error instanceof AxiosError) {
    const msg = (error.response?.data as { message?: string | string[] })?.message;
    if (Array.isArray(msg)) return msg.join('. ');
    if (msg) return msg;
    if (!error.response) return 'Sem conexão com o servidor. Verifique a internet.';
  }
  return fallback;
}

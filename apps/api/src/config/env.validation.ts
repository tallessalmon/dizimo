/** Valida as variáveis de ambiente na subida da aplicação. */
export function validateEnv(env: Record<string, unknown>) {
  const errors: string[] = [];
  if (!env.DATABASE_URL) errors.push('DATABASE_URL é obrigatória');
  const secret = String(env.JWT_SECRET ?? '');
  if (secret.length < 32) {
    errors.push('JWT_SECRET é obrigatória e precisa ter pelo menos 32 caracteres');
  }
  if (errors.length) {
    throw new Error(`Configuração inválida:\n- ${errors.join('\n- ')}`);
  }
  return env;
}

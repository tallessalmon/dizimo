import { config } from 'dotenv';
import path from 'node:path';
import { defineConfig } from 'prisma/config';

// O .env fica na raiz do monorepo
config({ path: [path.resolve(__dirname, '../../.env'), path.resolve(__dirname, '.env')], quiet: true });

export default defineConfig({
  schema: path.join('prisma', 'schema.prisma'),
  migrations: {
    path: path.join('prisma', 'migrations'),
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    // Vazio no `prisma generate` (CI/instalação); obrigatório em migrate/deploy.
    url: process.env.DATABASE_URL ?? '',
  },
});

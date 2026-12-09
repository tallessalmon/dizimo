/**
 * Prepara um banco vazio: tema padrão, uma comunidade, um banco e o usuário administrador.
 * Não mexe em nada se já houver dados. Uso: npm run db:seed
 * Variáveis opcionais: ADMIN_USERNAME, ADMIN_PASSWORD, ADMIN_NAME, SEED_COMMUNITY
 */
import { config } from 'dotenv';
import path from 'node:path';
import { hash } from 'bcryptjs';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '../src/generated/prisma/client';

config({
  path: [path.resolve(__dirname, '../../../.env'), path.resolve(__dirname, '../.env')],
  quiet: true,
});

const url = String(process.env.DATABASE_URL).replace(/^mysql:\/\//, 'mariadb://');
const prisma = new PrismaClient({ adapter: new PrismaMariaDb(url) });

async function main() {
  const community = process.env.SEED_COMMUNITY ?? 'Matriz';

  if (!(await prisma.community.count())) {
    await prisma.community.create({ data: { name: community, status: true } });
    console.log(`✔ Comunidade "${community}" criada`);
  }

  if (!(await prisma.user.count())) {
    const password = process.env.ADMIN_PASSWORD;
    if (!password || password.length < 8) {
      throw new Error('Defina ADMIN_PASSWORD (mínimo 8 caracteres) para criar o administrador');
    }
    const admin = await prisma.user.create({
      data: {
        username: process.env.ADMIN_USERNAME ?? 'admin',
        name: process.env.ADMIN_NAME ?? 'Administrador',
        password: await hash(password, 12),
        profile: 'administrador',
        community,
        phone: '',
        email: '',
        status: true,
      },
    });
    console.log(`✔ Usuário "${admin.username}" criado`);

    if (!(await prisma.theme.count())) {
      await prisma.theme.create({
        data: {
          primary: '#9b5148',
          secundary: '#b47d75',
          siderBg: '#3b1f1c',
          subMenuItemBg: '#2e1816',
          darkItemBg: '#3b1f1c',
          darkSubMenuItemBg: '#2e1816',
          user_id: admin.id,
        },
      });
      console.log('✔ Tema padrão criado');
    }
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());

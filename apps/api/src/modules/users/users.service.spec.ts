import { describe, expect, it, vi } from 'vitest';
import { BadRequestException, ConflictException } from '@nestjs/common';
import { compare } from 'bcryptjs';
import { UsersService } from './users.service';

function prismaMock() {
  return {
    user: {
      findFirst: vi.fn().mockResolvedValue(null),
      create: vi.fn(({ data }) => Promise.resolve({ id: 1, ...data })),
      update: vi.fn(({ data }) => Promise.resolve({ id: 1, ...data })),
    },
  };
}

describe('UsersService', () => {
  it('grava a senha com hash bcrypt', async () => {
    const prisma = prismaMock();
    const service = new UsersService(prisma as never);
    await service.create({
      name: 'Ana',
      username: 'ana',
      password: 'segredo1',
      profile: 'usuario',
      community: 'Matriz',
    });
    const saved = prisma.user.create.mock.calls[0][0].data.password;
    expect(saved).not.toBe('segredo1');
    expect(await compare('segredo1', saved)).toBe(true);
  });

  it('não altera a senha quando ela vem em branco na edição', async () => {
    const prisma = prismaMock();
    const service = new UsersService(prisma as never);
    await service.update(2, { name: 'Ana Maria', password: '' }, 1);
    expect(prisma.user.update.mock.calls[0][0].data).toEqual({ name: 'Ana Maria' });
  });

  it('nunca seleciona o campo senha nas respostas', async () => {
    const prisma = prismaMock();
    const service = new UsersService(prisma as never);
    await service.update(2, { name: 'Ana' }, 1);
    expect(prisma.user.update.mock.calls[0][0].select.password).toBeUndefined();
  });

  it('recusa usuário repetido', async () => {
    const prisma = prismaMock();
    prisma.user.findFirst.mockResolvedValue({ id: 9 });
    const service = new UsersService(prisma as never);
    await expect(
      service.create({
        name: 'X',
        username: 'ana',
        password: 'segredo1',
        profile: 'usuario',
        community: 'Matriz',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('impede o administrador de desativar a si mesmo', async () => {
    const service = new UsersService(prismaMock() as never);
    await expect(service.update(1, { status: false }, 1)).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });
});

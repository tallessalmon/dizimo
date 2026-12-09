import { describe, expect, it, vi } from 'vitest';
import { ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from './roles.guard';
import { Role } from '../roles';

const ctx = (profile?: string) =>
  ({
    getHandler: () => null,
    getClass: () => null,
    switchToHttp: () => ({ getRequest: () => ({ user: profile ? { profile } : undefined }) }),
  }) as never;

describe('RolesGuard', () => {
  const reflector = new Reflector();

  it('libera rotas sem restrição de perfil', () => {
    vi.spyOn(reflector, 'getAllAndOverride').mockReturnValue(undefined);
    expect(new RolesGuard(reflector).canActivate(ctx(Role.USER))).toBe(true);
  });

  it('bloqueia usuário comum em rota de administrador', () => {
    vi.spyOn(reflector, 'getAllAndOverride').mockReturnValue([Role.ADMIN]);
    expect(() => new RolesGuard(reflector).canActivate(ctx(Role.USER))).toThrow(ForbiddenException);
  });

  it('libera administrador', () => {
    vi.spyOn(reflector, 'getAllAndOverride').mockReturnValue([Role.ADMIN]);
    expect(new RolesGuard(reflector).canActivate(ctx(Role.ADMIN))).toBe(true);
  });
});

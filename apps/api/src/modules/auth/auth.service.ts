import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare } from 'bcryptjs';
import { PrismaService } from '../../prisma/prisma.service';
import type { JwtPayload, Role } from '../../common/roles';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwt: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async signIn(username: string, password: string) {
    const user = await this.prisma.user.findFirst({
      where: { username: username.trim() },
    });
    // Mesma mensagem para usuário inexistente, senha errada ou inativo
    const valid = user && (await compare(password, user.password || ''));
    if (!user || !valid || !user.status) {
      throw new UnauthorizedException('Usuário ou senha inválidos');
    }

    const payload: JwtPayload = {
      sub: user.id,
      username: user.username,
      name: user.name,
      profile: user.profile as Role,
      community: user.community,
    };
    return { access_token: await this.jwt.signAsync(payload) };
  }
}

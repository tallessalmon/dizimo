import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { hash } from 'bcryptjs';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

/** Campos devolvidos pela API — a senha nunca sai do servidor. */
const publicFields = {
  id: true,
  name: true,
  username: true,
  profile: true,
  community: true,
  phone: true,
  email: true,
  status: true,
  created_at: true,
  updated_at: true,
} as const;

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  private async ensureUniqueUsername(username: string, ignoreId?: number) {
    const exists = await this.prisma.user.findFirst({
      where: { username, NOT: ignoreId ? { id: ignoreId } : undefined },
      select: { id: true },
    });
    if (exists) throw new ConflictException('Este usuário já está em uso');
  }

  async create(dto: CreateUserDto) {
    await this.ensureUniqueUsername(dto.username);
    return this.prisma.user.create({
      data: {
        ...dto,
        phone: dto.phone ?? '',
        email: dto.email ?? '',
        status: dto.status ?? true,
        password: await hash(dto.password, 12),
      },
      select: publicFields,
    });
  }

  findAll() {
    return this.prisma.user.findMany({
      select: publicFields,
      orderBy: { name: 'asc' },
    });
  }

  findOne(id: number) {
    return this.prisma.user.findUniqueOrThrow({
      where: { id },
      select: publicFields,
    });
  }

  async update(id: number, dto: UpdateUserDto, currentUserId: number) {
    if (dto.username) await this.ensureUniqueUsername(dto.username, id);
    if (id === currentUserId && dto.status === false) {
      throw new BadRequestException('Você não pode desativar o próprio usuário');
    }
    const { password, ...rest } = dto;
    return this.prisma.user.update({
      where: { id },
      data: {
        ...rest,
        ...(password ? { password: await hash(password, 12) } : {}),
      },
      select: publicFields,
    });
  }
}

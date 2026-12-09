import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateTitherDto, UpdateTitherDto } from './dto/tither.dto';
import { isAdmin, type JwtPayload } from '../../common/roles';

@Injectable()
export class TithersService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateTitherDto, user: JwtPayload) {
    return this.prisma.tithers.create({
      data: { ...dto, user_id: user.sub },
    });
  }

  /** Lista com o último dízimo de cada um (o histórico completo é sob demanda). */
  async findAll() {
    const tithers = await this.prisma.tithers.findMany({
      orderBy: { fullName: 'asc' },
      include: {
        Tithe: {
          orderBy: { date: 'desc' },
          take: 1,
          select: { date: true, value: true },
        },
      },
    });
    return tithers.map(({ Tithe, ...t }) => ({
      ...t,
      lastTithe: Tithe[0] ?? null,
    }));
  }

  findOne(id: number) {
    return this.prisma.tithers.findUniqueOrThrow({ where: { id } });
  }

  /** Histórico de devoluções — administradores veem tudo; usuários, só a própria comunidade. */
  findTithes(id: number, user: JwtPayload) {
    return this.prisma.tithe.findMany({
      where: {
        tither_id: id,
        ...(isAdmin(user) ? {} : { community: user.community }),
      },
      orderBy: { date: 'desc' },
      include: { bank: { select: { bank_name: true } } },
    });
  }

  update(id: number, dto: UpdateTitherDto) {
    return this.prisma.tithers.update({ where: { id }, data: dto });
  }

  remove(id: number) {
    return this.prisma.tithers.delete({ where: { id } });
  }
}

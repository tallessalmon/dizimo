import { BadRequestException, Injectable } from '@nestjs/common';
import dayjs from 'dayjs';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateTitheDto, ListQueryDto } from './dto/tithe.dto';
import { isAdmin, type JwtPayload } from '../../common/roles';
import { toDateRange } from '../../common/utils/date-range';

@Injectable()
export class TithesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateTitheDto, user: JwtPayload) {
    // Dinheiro não tem banco, mas a coluna é obrigatória: usa o primeiro banco cadastrado.
    let bankId = dto.mode_pay === 'pix' ? dto.bank_id : undefined;
    if (!bankId) {
      const first = await this.prisma.bank.findFirst({
        orderBy: { id: 'asc' },
        select: { id: true },
      });
      if (!first) {
        throw new BadRequestException('Cadastre ao menos um banco antes de lançar dízimos');
      }
      bankId = first.id;
    }

    return this.prisma.tithe.create({
      data: {
        tither_id: dto.tither_id,
        // Normaliza para o 1º dia do mês, ao meio-dia, evitando "voltar" um mês por fuso horário
        date: dayjs(dto.date).date(1).toDate(),
        value: dto.value,
        mode_pay: dto.mode_pay,
        bank_id: bankId,
        community: user.community,
        user_id: user.sub,
      },
    });
  }

  findAll(query: ListQueryDto, user: JwtPayload) {
    const date = toDateRange(query.from, query.to, 'month');
    const community = isAdmin(user) ? query.community : user.community;
    return this.prisma.tithe.findMany({
      where: { date, ...(community ? { community } : {}) },
      orderBy: [{ date: 'asc' }, { id: 'asc' }],
      include: {
        tither: { select: { fullName: true } },
        bank: { select: { bank_name: true } },
        user: { select: { name: true } },
      },
    });
  }

  remove(id: number) {
    return this.prisma.tithe.delete({ where: { id } });
  }
}

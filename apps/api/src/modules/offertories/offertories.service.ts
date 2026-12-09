import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateOffertoryDto } from './dto/offertory.dto';
import { ListQueryDto } from '../tithes/dto/tithe.dto';
import { isAdmin, type JwtPayload } from '../../common/roles';
import { toDateRange } from '../../common/utils/date-range';

@Injectable()
export class OffertoriesService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateOffertoryDto, user: JwtPayload) {
    return this.prisma.offertory.create({
      data: {
        date: dto.date,
        value: dto.value,
        community: user.community,
        user_id: user.sub,
      },
    });
  }

  findAll(query: ListQueryDto, user: JwtPayload) {
    const date = toDateRange(query.from, query.to, 'day');
    const community = isAdmin(user) ? query.community : user.community;
    return this.prisma.offertory.findMany({
      where: { date, ...(community ? { community } : {}) },
      orderBy: [{ date: 'asc' }, { id: 'asc' }],
      include: { user: { select: { name: true } } },
    });
  }

  remove(id: number) {
    return this.prisma.offertory.delete({ where: { id } });
  }
}

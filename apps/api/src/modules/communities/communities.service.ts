import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateCommunityDto, UpdateCommunityDto } from './dto/community.dto';

@Injectable()
export class CommunitiesService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateCommunityDto) {
    return this.prisma.community.create({
      data: { name: dto.name.trim(), status: dto.status ?? true },
    });
  }

  findAll() {
    return this.prisma.community.findMany({ orderBy: { name: 'asc' } });
  }

  update(id: number, dto: UpdateCommunityDto) {
    return this.prisma.community.update({ where: { id }, data: dto });
  }
}

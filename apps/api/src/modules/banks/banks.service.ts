import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateBankDto, UpdateBankDto } from './dto/bank.dto';

@Injectable()
export class BanksService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateBankDto) {
    return this.prisma.bank.create({ data: dto });
  }

  findAll() {
    return this.prisma.bank.findMany({ orderBy: { bank_name: 'asc' } });
  }

  update(id: number, dto: UpdateBankDto) {
    return this.prisma.bank.update({ where: { id }, data: dto });
  }
}

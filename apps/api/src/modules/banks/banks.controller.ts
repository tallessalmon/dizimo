import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { BanksService } from './banks.service';
import { CreateBankDto, UpdateBankDto } from './dto/bank.dto';
import { AdminOnly } from '../../common/decorators/roles.decorator';

@Controller('banks')
export class BanksController {
  constructor(private readonly banks: BanksService) {}

  @Get()
  findAll() {
    return this.banks.findAll();
  }

  @AdminOnly()
  @Post()
  create(@Body() dto: CreateBankDto) {
    return this.banks.create(dto);
  }

  @AdminOnly()
  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateBankDto) {
    return this.banks.update(id, dto);
  }
}

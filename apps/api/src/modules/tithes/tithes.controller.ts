import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Query } from '@nestjs/common';
import { TithesService } from './tithes.service';
import { CreateTitheDto, ListQueryDto } from './dto/tithe.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AdminOnly } from '../../common/decorators/roles.decorator';
import type { JwtPayload } from '../../common/roles';

@Controller('tithes')
export class TithesController {
  constructor(private readonly tithes: TithesService) {}

  @Post()
  create(@Body() dto: CreateTitheDto, @CurrentUser() user: JwtPayload) {
    return this.tithes.create(dto, user);
  }

  @Get()
  findAll(@Query() query: ListQueryDto, @CurrentUser() user: JwtPayload) {
    return this.tithes.findAll(query, user);
  }

  @AdminOnly()
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.tithes.remove(id);
  }
}

import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Query } from '@nestjs/common';
import { OffertoriesService } from './offertories.service';
import { CreateOffertoryDto } from './dto/offertory.dto';
import { ListQueryDto } from '../tithes/dto/tithe.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AdminOnly } from '../../common/decorators/roles.decorator';
import type { JwtPayload } from '../../common/roles';

@Controller('offertories')
export class OffertoriesController {
  constructor(private readonly offertories: OffertoriesService) {}

  @Post()
  create(@Body() dto: CreateOffertoryDto, @CurrentUser() user: JwtPayload) {
    return this.offertories.create(dto, user);
  }

  @Get()
  findAll(@Query() query: ListQueryDto, @CurrentUser() user: JwtPayload) {
    return this.offertories.findAll(query, user);
  }

  @AdminOnly()
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.offertories.remove(id);
  }
}

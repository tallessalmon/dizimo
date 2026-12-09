import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { TithersService } from './tithers.service';
import { CreateTitherDto, UpdateTitherDto } from './dto/tither.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AdminOnly } from '../../common/decorators/roles.decorator';
import type { JwtPayload } from '../../common/roles';

@Controller('tithers')
export class TithersController {
  constructor(private readonly tithers: TithersService) {}

  @Post()
  create(@Body() dto: CreateTitherDto, @CurrentUser() user: JwtPayload) {
    return this.tithers.create(dto, user);
  }

  @Get()
  findAll() {
    return this.tithers.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.tithers.findOne(id);
  }

  @Get(':id/tithes')
  findTithes(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: JwtPayload) {
    return this.tithers.findTithes(id, user);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateTitherDto) {
    return this.tithers.update(id, dto);
  }

  @AdminOnly()
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.tithers.remove(id);
  }
}

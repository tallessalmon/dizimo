import { Body, Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { MessagesService } from './messages.service';
import { CreateMessageDto } from './dto/message.dto';
import { AdminOnly } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import type { JwtPayload } from '../../common/roles';

@AdminOnly()
@Controller('messages')
export class MessagesController {
  constructor(private readonly messages: MessagesService) {}

  @Get()
  findAll() {
    return this.messages.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.messages.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateMessageDto, @CurrentUser() user: JwtPayload) {
    return this.messages.create(dto, user.sub);
  }
}

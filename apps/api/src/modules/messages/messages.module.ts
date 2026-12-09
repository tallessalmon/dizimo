import { Module } from '@nestjs/common';
import { MessagesController } from './messages.controller';
import { MessagesService } from './messages.service';
import { BirthdaysTask } from './birthdays.task';

@Module({
  controllers: [MessagesController],
  providers: [MessagesService, BirthdaysTask],
})
export class MessagesModule {}

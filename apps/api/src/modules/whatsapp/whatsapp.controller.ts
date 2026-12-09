import { Controller, Get, Post } from '@nestjs/common';
import { WhatsappService } from './whatsapp.service';
import { AdminOnly } from '../../common/decorators/roles.decorator';

@AdminOnly()
@Controller('whatsapp')
export class WhatsappController {
  constructor(private readonly whatsapp: WhatsappService) {}

  @Get('status')
  status() {
    return this.whatsapp.getStatus();
  }

  @Post('restart')
  restart() {
    return this.whatsapp.restart();
  }
}

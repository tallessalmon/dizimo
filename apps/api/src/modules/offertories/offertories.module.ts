import { Module } from '@nestjs/common';
import { OffertoriesController } from './offertories.controller';
import { OffertoriesService } from './offertories.service';

@Module({
  controllers: [OffertoriesController],
  providers: [OffertoriesService],
})
export class OffertoriesModule {}

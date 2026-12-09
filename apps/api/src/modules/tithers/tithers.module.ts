import { Module } from '@nestjs/common';
import { TithersController } from './tithers.controller';
import { TithersService } from './tithers.service';

@Module({ controllers: [TithersController], providers: [TithersService] })
export class TithersModule {}

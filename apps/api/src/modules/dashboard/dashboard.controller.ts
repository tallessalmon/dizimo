import { Controller, Get, ParseIntPipe, Query } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import type { JwtPayload } from '../../common/roles';

@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboard: DashboardService) {}

  @Get()
  summary(
    @CurrentUser() user: JwtPayload,
    @Query('year', new ParseIntPipe({ optional: true })) year?: number,
  ) {
    return this.dashboard.summary(year ?? new Date().getFullYear(), user);
  }

  @Get('birthdays')
  birthdays(@CurrentUser() user: JwtPayload) {
    return this.dashboard.birthdays(user);
  }
}

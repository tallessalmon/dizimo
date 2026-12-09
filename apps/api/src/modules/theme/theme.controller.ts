import { Body, Controller, Get, Post } from '@nestjs/common';
import { ThemeService } from './theme.service';
import { CreateThemeDto } from './dto/theme.dto';
import { Public } from '../../common/decorators/public.decorator';
import { AdminOnly } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import type { JwtPayload } from '../../common/roles';

@Controller()
export class ThemeController {
  constructor(private readonly theme: ThemeService) {}

  @Public()
  @Get('settings')
  settings() {
    return this.theme.settings();
  }

  @Public()
  @Get('theme')
  current() {
    return this.theme.current();
  }

  @AdminOnly()
  @Post('theme')
  save(@Body() dto: CreateThemeDto, @CurrentUser() user: JwtPayload) {
    return this.theme.save(dto, user.sub);
  }
}

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateThemeDto } from './dto/theme.dto';

/** Cores usadas enquanto nenhum tema foi salvo. */
export const DEFAULT_THEME: CreateThemeDto = {
  primary: '#9b5148',
  secundary: '#b47d75',
  siderBg: '#3b1f1c',
  subMenuItemBg: '#2e1816',
  darkItemBg: '#3b1f1c',
  darkSubMenuItemBg: '#2e1816',
};

@Injectable()
export class ThemeService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  async current() {
    const theme = await this.prisma.theme.findFirst({
      orderBy: { id: 'desc' },
      select: {
        primary: true,
        secundary: true,
        siderBg: true,
        subMenuItemBg: true,
        darkItemBg: true,
        darkSubMenuItemBg: true,
      },
    });
    return theme ?? DEFAULT_THEME;
  }

  save(dto: CreateThemeDto, userId: number) {
    return this.prisma.theme.create({ data: { ...dto, user_id: userId } });
  }

  /** Configurações públicas que o front precisa antes do login. */
  async settings() {
    const bucket = this.config.get<string>('AWS_BUCKET_NAME', 'images-psrl');
    return {
      parishName: this.config.get('PARISH_NAME', 'Paróquia Santa Rosa de Lima'),
      parishCity: this.config.get('PARISH_CITY', 'Sarzedo'),
      imageBaseUrl: `https://${bucket}.s3.amazonaws.com/`,
      theme: await this.current(),
    };
  }
}

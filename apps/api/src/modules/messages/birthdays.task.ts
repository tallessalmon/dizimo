import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron } from '@nestjs/schedule';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import dayjs from 'dayjs';
import { PrismaService } from '../../prisma/prisma.service';
import { WhatsappService } from '../whatsapp/whatsapp.service';
import { firstName } from './messages.service';

const escapeXml = (s: string) => s.replace(/[<>&'"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** Todo dia ao meio-dia (horário de Brasília) envia o cartão de aniversário. */
@Injectable()
export class BirthdaysTask {
  private readonly logger = new Logger(BirthdaysTask.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly whatsapp: WhatsappService,
    private readonly config: ConfigService,
  ) {}

  @Cron('0 12 * * *', { timeZone: 'America/Sao_Paulo' })
  async run() {
    if (!this.whatsapp.isReady()) return;

    const today = dayjs();
    const tithers = await this.prisma.tithers.findMany({
      where: { phone: { not: null } },
      select: { fullName: true, phone: true, birthday: true },
    });
    const birthdays = tithers.filter(
      (t) =>
        dayjs(t.birthday).month() === today.month() && dayjs(t.birthday).date() === today.date(),
    );
    if (!birthdays.length) return;

    const template = await readFile(
      path.resolve(__dirname, '../../../public/congratulacoes.svg'),
      'utf8',
    );
    const parish = this.config.get('PARISH_NAME', 'Paróquia Santa Rosa de Lima');

    for (const t of birthdays) {
      const name = firstName(t.fullName);
      const png = await sharp(
        Buffer.from(template.replace('%NOME%', escapeXml(name.toUpperCase()))),
      )
        .png()
        .toBuffer();
      const caption =
        `Olá *${name}*,\n\nNós da ${parish} estamos passando aqui para lhe desejar um feliz aniversário, ` +
        `e que Deus possa sempre iluminar sua vida com muitas bênçãos e felicidades 🙏🏼🎂`;
      const ok = await this.whatsapp.sendImage(
        t.phone!,
        { data: png, mimetype: 'image/png', filename: 'aniversario.png' },
        caption,
      );
      this.logger.log(`Aniversário de ${name}: ${ok ? 'enviado' : 'falhou'}`);
    }
  }
}

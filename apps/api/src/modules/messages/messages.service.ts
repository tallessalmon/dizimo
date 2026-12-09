import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { WhatsappService } from '../whatsapp/whatsapp.service';
import { CreateMessageDto } from './dto/message.dto';

const MIME: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
};

/** "MARIA DA SILVA" → "Maria" */
export const firstName = (fullName: string) => {
  const first = fullName.trim().split(/\s+/)[0] ?? '';
  return first.charAt(0).toUpperCase() + first.slice(1).toLowerCase();
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

@Injectable()
export class MessagesService {
  private readonly logger = new Logger(MessagesService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly whatsapp: WhatsappService,
    private readonly config: ConfigService,
  ) {}

  findAll() {
    return this.prisma.informations.findMany({
      orderBy: { created_at: 'desc' },
      include: { user: { select: { name: true } } },
    });
  }

  findOne(id: number) {
    return this.prisma.informations.findUniqueOrThrow({
      where: { id },
      include: { user: { select: { name: true } } },
    });
  }

  async create(dto: CreateMessageDto, userId: number) {
    const recipients = await this.prisma.tithers.findMany({
      where: { community: { in: dto.group }, phone: { not: null } },
      select: { fullName: true, phone: true },
    });
    const saved = await this.prisma.informations.create({
      data: {
        abrangence: JSON.stringify(dto.group),
        message: dto.message,
        image: dto.image ?? '',
        user_id: userId,
      },
    });

    const whatsappReady = this.whatsapp.isReady();
    // O envio roda em segundo plano para a tela não ficar esperando
    if (whatsappReady) void this.broadcast(dto, recipients);

    return { ...saved, recipients: recipients.length, whatsappReady };
  }

  private async broadcast(
    dto: CreateMessageDto,
    recipients: { fullName: string; phone: string | null }[],
  ) {
    let image: { data: Buffer; mimetype: string; filename: string } | null = null;
    if (dto.image) {
      const bucket = this.config.get('AWS_BUCKET_NAME', 'images-psrl');
      const res = await fetch(`https://${bucket}.s3.amazonaws.com/${dto.image}`);
      if (res.ok) {
        const ext = dto.image.split('.').pop()!.toLowerCase();
        image = {
          data: Buffer.from(await res.arrayBuffer()),
          mimetype: MIME[ext] ?? 'image/jpeg',
          filename: dto.image,
        };
      }
    }

    let sent = 0;
    for (const r of recipients) {
      const text = dto.message.replace(/%nome%/gi, `*${firstName(r.fullName)}*`);
      if (await this.whatsapp.sendImage(r.phone!, image, text)) sent++;
      await sleep(1500); // intervalo entre envios para não ser bloqueado pelo WhatsApp
    }
    this.logger.log(`Informativo enviado para ${sent}/${recipients.length}`);
  }
}

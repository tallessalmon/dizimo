import { Injectable, Logger, OnApplicationBootstrap, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { Client, LocalAuth, MessageMedia, RemoteAuth } from 'whatsapp-web.js';
import { AwsS3Store } from 'wwebjs-aws-s3';
import qrcode from 'qrcode-terminal';

export type WhatsappStatus = 'disabled' | 'starting' | 'qr' | 'ready' | 'disconnected';

/**
 * Cliente do WhatsApp Web. Sobe em segundo plano (não trava o boot da API)
 * e expõe o status/QR para a tela de configurações.
 */
@Injectable()
export class WhatsappService implements OnApplicationBootstrap, OnModuleDestroy {
  private readonly logger = new Logger(WhatsappService.name);
  private client: Client | null = null;
  private status: WhatsappStatus = 'disabled';
  private qr: string | null = null;

  constructor(private readonly config: ConfigService) {}

  get enabled() {
    return this.config.get('WHATSAPP_ENABLED') === 'true';
  }

  onApplicationBootstrap() {
    if (this.enabled) void this.start();
  }

  async onModuleDestroy() {
    await this.client?.destroy().catch(() => undefined);
  }

  getStatus() {
    return { enabled: this.enabled, status: this.status, qr: this.qr };
  }

  isReady() {
    return this.status === 'ready' && !!this.client;
  }

  async restart() {
    await this.client?.destroy().catch(() => undefined);
    this.client = null;
    if (this.enabled) void this.start();
    return this.getStatus();
  }

  private buildAuthStrategy() {
    const bucketName = this.config.get<string>('AWS_WHATSAPP_BUCKET_NAME');
    const accessKeyId = this.config.get<string>('AWS_ACCESS_KEY_ID');
    const secretAccessKey = this.config.get<string>('AWS_SECRET_ACCESS_KEY');
    if (!bucketName || !accessKeyId || !secretAccessKey) {
      return new LocalAuth({ clientId: 'session' });
    }
    // Sessão no S3: sobrevive a redeploys (ex.: Heroku, disco efêmero)
    const store = new AwsS3Store({
      bucketName,
      remoteDataPath: 'whatsapp/store/',
      s3Client: new S3Client({
        region: this.config.get('AWS_REGION', 'us-east-1'),
        credentials: { accessKeyId, secretAccessKey },
      }),
      putObjectCommand: PutObjectCommand,
      headObjectCommand: HeadObjectCommand,
      getObjectCommand: GetObjectCommand,
      deleteObjectCommand: DeleteObjectCommand,
    });
    return new RemoteAuth({
      clientId: 'session',
      dataPath: '.wwebjs_auth',
      store,
      backupSyncIntervalMs: 600_000,
    });
  }

  private async start() {
    this.status = 'starting';
    this.qr = null;
    try {
      const executablePath = this.config.get<string>('CHROME_EXECUTABLE_PATH') || undefined;
      const client = new Client({
        authStrategy: this.buildAuthStrategy(),
        puppeteer: {
          headless: true,
          executablePath,
          args: ['--no-sandbox', '--disable-setuid-sandbox'],
        },
      });
      client.on('qr', (qr) => {
        this.status = 'qr';
        this.qr = qr;
        qrcode.generate(qr, { small: true });
        this.logger.log('Leia o QR Code em Configurações > WhatsApp');
      });
      client.on('ready', () => {
        this.status = 'ready';
        this.qr = null;
        this.logger.log('WhatsApp conectado');
      });
      client.on('disconnected', (reason) => {
        this.status = 'disconnected';
        this.logger.warn(`WhatsApp desconectado: ${reason}`);
      });
      this.client = client;
      await client.initialize();
    } catch (err) {
      this.status = 'disconnected';
      this.logger.error('Falha ao iniciar o WhatsApp', err as Error);
    }
  }

  /** Resolve o ID do WhatsApp do número (lida com o 9º dígito automaticamente). */
  private async resolveChatId(phone: string): Promise<string | null> {
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10) return null;
    const full = digits.startsWith('55') ? digits : `55${digits}`;
    const id = await this.client!.getNumberId(full);
    return id?._serialized ?? null;
  }

  async sendImage(
    phone: string,
    image: { data: Buffer; mimetype: string; filename: string } | null,
    caption: string,
  ): Promise<boolean> {
    if (!this.isReady()) return false;
    try {
      const chatId = await this.resolveChatId(phone);
      if (!chatId) return false;
      if (image) {
        const media = new MessageMedia(
          image.mimetype,
          image.data.toString('base64'),
          image.filename,
        );
        await this.client!.sendMessage(chatId, media, { caption });
      } else {
        await this.client!.sendMessage(chatId, caption);
      }
      return true;
    } catch (err) {
      this.logger.warn(`Falha ao enviar para ${phone}: ${String(err)}`);
      return false;
    }
  }
}

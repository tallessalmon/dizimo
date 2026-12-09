import { BadRequestException, Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { randomUUID } from 'node:crypto';

const ALLOWED = new Map([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
]);

/** Upload de imagens para o S3 feito pelo servidor — as chaves AWS nunca vão para o navegador. */
@Injectable()
export class UploadsService {
  private readonly s3: S3Client | null;
  private readonly bucket: string;

  constructor(config: ConfigService) {
    this.bucket = config.get('AWS_BUCKET_NAME', 'images-psrl');
    const accessKeyId = config.get<string>('AWS_ACCESS_KEY_ID');
    const secretAccessKey = config.get<string>('AWS_SECRET_ACCESS_KEY');
    this.s3 =
      accessKeyId && secretAccessKey
        ? new S3Client({
            region: config.get('AWS_REGION', 'us-east-1'),
            credentials: { accessKeyId, secretAccessKey },
          })
        : null;
  }

  async uploadImage(file?: Express.Multer.File) {
    if (!this.s3) {
      throw new ServiceUnavailableException(
        'Upload de imagens não configurado (variáveis AWS ausentes)',
      );
    }
    const ext = file && ALLOWED.get(file.mimetype);
    if (!file || !ext) {
      throw new BadRequestException('Envie uma imagem JPG, PNG ou WEBP');
    }
    const key = `${randomUUID()}.${ext}`;
    await this.s3.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
      }),
    );
    return { key, url: `https://${this.bucket}.s3.amazonaws.com/${key}` };
  }
}

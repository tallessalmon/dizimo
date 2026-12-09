import {
  ArrayMinSize,
  IsArray,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';

export class CreateMessageDto {
  @IsString()
  @IsNotEmpty({ message: 'Escreva a mensagem' })
  @MaxLength(4000)
  message: string;

  /** Chave da imagem já enviada para o S3 via /uploads/image. */
  @IsOptional()
  @Matches(/^[0-9a-f-]{36}\.(jpg|png|webp|jpeg|gif)$/i, {
    message: 'Imagem inválida',
  })
  image?: string;

  @IsArray()
  @ArrayMinSize(1, { message: 'Escolha ao menos uma comunidade' })
  @IsString({ each: true })
  group: string[];
}

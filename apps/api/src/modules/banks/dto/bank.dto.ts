import { PartialType } from '@nestjs/mapped-types';
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateBankDto {
  @IsInt()
  @Min(0)
  code: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  bank_name: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(25, {
    message: 'O nome do favorecido no PIX pode ter no máximo 25 caracteres',
  })
  owner_account_name: string;

  @IsString()
  @IsNotEmpty()
  agency: string;

  @IsString()
  @IsNotEmpty()
  account: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(77)
  pix_key: string;

  @IsOptional()
  @IsBoolean()
  status?: boolean;
}

export class UpdateBankDto extends PartialType(CreateBankDto) {}

import { PartialType } from '@nestjs/mapped-types';
import { Transform, Type } from 'class-transformer';
import { toNoon } from '../../../common/utils/dates';
import {
  IsDate,
  IsEmail,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
} from 'class-validator';

const digits = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.replace(/\D/g, '') || undefined : value;
const emptyToUndefined = ({ value }: { value: unknown }) =>
  value === '' || value === null ? undefined : value;

export class CreateTitherDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toUpperCase() : value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  fullName: string;

  @IsString()
  @IsNotEmpty()
  community: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  address: string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  number: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  district: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  city: string;

  @Transform(({ value }) => {
    const d = typeof value === 'string' ? value.replace(/\D/g, '') : value;
    return d === '' || d === null || d === undefined ? undefined : Number(d);
  })
  @IsOptional()
  @IsInt({ message: 'CEP inválido' })
  zip?: number;

  @Transform(digits)
  @IsOptional()
  @IsString()
  @MaxLength(13)
  phone?: string;

  @Transform(emptyToUndefined)
  @IsOptional()
  @IsEmail({}, { message: 'E-mail inválido' })
  email?: string;

  @Transform(digits)
  @IsOptional()
  @Matches(/^\d{11}$/, { message: 'CPF deve ter 11 dígitos' })
  cpf?: string;

  @Transform(({ value }) => toNoon(value))
  @IsDate({ message: 'Data de nascimento inválida' })
  birthday: Date;

  @Transform(emptyToUndefined)
  @IsOptional()
  @IsIn(['Masculino', 'Feminino', '-'])
  gender?: string;
}

export class UpdateTitherDto extends PartialType(CreateTitherDto) {}

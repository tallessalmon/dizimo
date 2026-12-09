import { Transform, Type } from 'class-transformer';
import { toNoon } from '../../../common/utils/dates';
import {
  IsDate,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Matches,
  ValidateIf,
} from 'class-validator';

export const PAYMENT_MODES = ['pix', 'dinheiro'] as const;

export class CreateTitheDto {
  @Type(() => Number)
  @IsInt()
  tither_id: number;

  /** Mês de referência (qualquer dia do mês). */
  @Transform(({ value }) => toNoon(value))
  @IsDate({ message: 'Mês de referência inválido' })
  date: Date;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive({ message: 'O valor precisa ser maior que zero' })
  value: number;

  @IsIn(PAYMENT_MODES)
  mode_pay: (typeof PAYMENT_MODES)[number];

  @ValidateIf((o: CreateTitheDto) => o.mode_pay === 'pix')
  @Type(() => Number)
  @IsInt({ message: 'Informe o banco do PIX' })
  bank_id?: number;
}

export class ListQueryDto {
  @IsOptional()
  @Matches(/^\d{4}-\d{2}(-\d{2})?$/)
  from?: string;

  @IsOptional()
  @Matches(/^\d{4}-\d{2}(-\d{2})?$/)
  to?: string;

  @IsOptional()
  @IsString()
  community?: string;
}

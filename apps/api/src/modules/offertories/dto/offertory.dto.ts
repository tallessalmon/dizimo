import { Transform, Type } from 'class-transformer';
import { toNoon } from '../../../common/utils/dates';
import { IsDate, IsNumber, IsPositive, MaxDate } from 'class-validator';

export class CreateOffertoryDto {
  @Transform(({ value }) => toNoon(value))
  @IsDate({ message: 'Data inválida' })
  @MaxDate(() => new Date(Date.now() + 24 * 3600 * 1000), {
    message: 'A data não pode ser futura',
  })
  date: Date;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive({ message: 'O valor precisa ser maior que zero' })
  value: number;
}

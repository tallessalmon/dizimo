import { PartialType } from '@nestjs/mapped-types';
import { CreateUserDto } from './create-user.dto';

/** Senha em branco ou ausente = mantém a atual. */
export class UpdateUserDto extends PartialType(CreateUserDto) {}

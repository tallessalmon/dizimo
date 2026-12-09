import {
  ArgumentsHost,
  Catch,
  ConflictException,
  ExceptionFilter,
  HttpException,
  NotFoundException,
} from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { Prisma } from '../../generated/prisma/client';

/** Traduz erros conhecidos do Prisma em respostas HTTP legíveis. */
@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter extends BaseExceptionFilter implements ExceptionFilter {
  catch(error: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    let mapped: HttpException | null = null;
    switch (error.code) {
      case 'P2002':
        mapped = new ConflictException('Já existe um registro com esses dados');
        break;
      case 'P2003':
        mapped = new ConflictException('Registro em uso por outros dados e não pode ser removido');
        break;
      case 'P2025':
        mapped = new NotFoundException('Registro não encontrado');
        break;
    }
    super.catch(mapped ?? error, host);
  }
}

import { AppError } from '@domain/errors/app-error';

export class ForbiddenError extends AppError {
  constructor(message = 'Acesso negado.') {
    super(message, 403);
  }
}

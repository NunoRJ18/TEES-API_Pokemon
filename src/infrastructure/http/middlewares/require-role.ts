import type { RequestHandler } from 'express';

import type { TrainerRole } from '@domain/entities/trainer-role';
import { ForbiddenError } from '@domain/errors/forbidden-error';
import { UnauthorizedError } from '@domain/errors/unauthorized-error';
import type { ITrainerRepository } from '@domain/repositories/trainer-repository';
import { authenticatedTrainerId } from './authenticate';

export function createRequireRole(
  trainers: ITrainerRepository,
  allowedRoles: readonly TrainerRole[],
): RequestHandler {
  return async (req, _res, next) => {
    const trainer = await trainers.findById(authenticatedTrainerId(req));
    if (!trainer) {
      throw new UnauthorizedError();
    }

    if (!allowedRoles.includes(trainer.role)) {
      throw new ForbiddenError();
    }

    req.user = { id: trainer.id, role: trainer.role };
    next();
  };
}

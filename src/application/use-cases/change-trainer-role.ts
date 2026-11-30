import type { TrainerRole } from '@domain/entities/trainer-role';
import { ConflictError } from '@domain/errors/conflict-error';
import { ForbiddenError } from '@domain/errors/forbidden-error';
import { TrainerNotFoundError } from '@domain/errors/trainer-not-found-error';
import type {
  ITrainerRepository,
  TrainerRoleSnapshot,
} from '@domain/repositories/trainer-repository';

export class ChangeTrainerRoleUseCase {
  constructor(private readonly trainers: ITrainerRepository) {}

  async execute(
    actor: TrainerRoleSnapshot,
    targetId: string,
    role: TrainerRole,
  ) {
    if (actor.id === targetId || actor.role === 'TRAINER') {
      throw new ForbiddenError();
    }

    if (actor.role === 'GYM_LEADER' && role === 'ADMIN') {
      throw new ForbiddenError();
    }

    const target = await this.trainers.findById(targetId);
    if (!target) {
      throw new TrainerNotFoundError();
    }

    if (actor.role === 'GYM_LEADER' && target.role === 'ADMIN') {
      throw new ForbiddenError();
    }

    const updated = await this.trainers.updateRoleIfUnchanged(
      actor,
      target,
      role,
    );
    if (!updated) {
      throw new ConflictError(
        'Os dados dos treinadores mudaram. Tente novamente.',
      );
    }

    return updated;
  }
}

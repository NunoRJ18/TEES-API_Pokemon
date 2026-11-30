import { Trainer } from '@domain/entities/trainer';
import type { TrainerRole } from '@domain/entities/trainer-role';

export interface TrainerCredentials {
  email: string;
  passwordHash: string;
}

export type TrainerRoleSnapshot = Pick<Trainer, 'id' | 'role'>;

export interface ITrainerRepository {
  create(trainer: Trainer, credentials?: TrainerCredentials): Promise<void>;
  findById(id: string): Promise<Trainer | null>;
  findCredentialsByEmail(
    email: string,
  ): Promise<{ trainer: Trainer; passwordHash: string } | null>;
  updateRoleIfUnchanged(
    actor: TrainerRoleSnapshot,
    target: TrainerRoleSnapshot,
    role: TrainerRole,
  ): Promise<Trainer | null>;
}

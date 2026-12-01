import { Trainer } from '@domain/entities/trainer';
import type { TrainerRole } from '@domain/entities/trainer-role';
import type {
  ITrainerRepository,
  TrainerCredentials,
  TrainerRoleSnapshot,
} from '@domain/repositories/trainer-repository';

export class InMemoryTrainerRepository implements ITrainerRepository {
  private readonly records = new Map<
    string,
    { trainer: Trainer; credentials?: TrainerCredentials }
  >();

  async create(trainer: Trainer, credentials?: TrainerCredentials) {
    this.records.set(trainer.id, { trainer, credentials });
  }

  async findById(id: string) {
    return this.records.get(id)?.trainer ?? null;
  }

  async findCredentialsByEmail(email: string) {
    for (const { trainer, credentials } of this.records.values()) {
      if (credentials?.email === email) {
        return { trainer, passwordHash: credentials.passwordHash };
      }
    }
    return null;
  }

  async updateRoleIfUnchanged(
    actor: TrainerRoleSnapshot,
    target: TrainerRoleSnapshot,
    role: TrainerRole,
  ) {
    const currentActor = this.records.get(actor.id)?.trainer;
    const currentTarget = this.records.get(target.id);
    if (
      currentActor?.role !== actor.role ||
      currentTarget?.trainer.role !== target.role
    ) {
      return null;
    }

    const { id, name, createdAt } = currentTarget.trainer;
    const trainer = new Trainer({ id, name, createdAt, role });
    currentTarget.trainer = trainer;
    return trainer;
  }
}

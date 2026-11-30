import type { Trainer } from '@domain/entities/trainer';

export function toTrainerDto(trainer: Trainer, email: string) {
  return {
    id: trainer.id,
    name: trainer.name,
    email,
    role: trainer.role,
    createdAt: trainer.createdAt,
  };
}

import { Trainer } from '@domain/entities/trainer';
import type { TrainerRole } from '@domain/entities/trainer-role';
import {
  ITrainerRepository,
  TrainerCredentials,
  TrainerRoleSnapshot,
} from '@domain/repositories/trainer-repository';
import { prisma } from '@infrastructure/database/prisma/prisma-client';
import type { Trainer as PrismaTrainer } from '@prisma/client';

const trainerFields = {
  id: true,
  name: true,
  createdAt: true,
  role: true,
} as const;

export class PrismaTrainerRepository implements ITrainerRepository {
  async create(
    trainer: Trainer,
    credentials?: TrainerCredentials,
  ): Promise<void> {
    await prisma.trainer.create({
      data: {
        id: trainer.id,
        name: trainer.name,
        createdAt: trainer.createdAt,
        role: trainer.role,
        email: credentials?.email,
        passwordHash: credentials?.passwordHash,
      },
      select: { id: true },
    });
  }

  async findById(id: string): Promise<Trainer | null> {
    const trainer = await prisma.trainer.findUnique({
      where: { id },
      select: trainerFields,
    });

    return trainer ? this.toDomain(trainer) : null;
  }

  async findCredentialsByEmail(email: string) {
    const trainer = await prisma.trainer.findUnique({
      where: { email },
      select: { ...trainerFields, passwordHash: true },
    });

    if (!trainer?.passwordHash) {
      return null;
    }

    return {
      trainer: this.toDomain(trainer),
      passwordHash: trainer.passwordHash,
    };
  }

  async updateRoleIfUnchanged(
    actor: TrainerRoleSnapshot,
    target: TrainerRoleSnapshot,
    role: TrainerRole,
  ): Promise<Trainer | null> {
    return prisma.$transaction(async (tx) => {
      // Lock both trainers in a fixed order before checking their current roles.
      const locked = await tx.$queryRaw<TrainerRoleSnapshot[]>`
        SELECT "id", "role" FROM "Trainer"
        WHERE "id" IN (${actor.id}, ${target.id})
        ORDER BY "id"
        FOR NO KEY UPDATE
      `;
      if (
        locked.find(({ id }) => id === actor.id)?.role !== actor.role ||
        locked.find(({ id }) => id === target.id)?.role !== target.role
      ) {
        return null;
      }

      const trainer = await tx.trainer.update({
        where: { id: target.id },
        data: { role },
        select: trainerFields,
      });
      return this.toDomain(trainer);
    });
  }

  private toDomain(
    trainer: Pick<PrismaTrainer, keyof typeof trainerFields>,
  ): Trainer {
    return new Trainer({
      id: trainer.id,
      name: trainer.name,
      createdAt: trainer.createdAt,
      role: trainer.role,
    });
  }
}

import { CapturedPokemon } from '@domain/entities/captured-pokemon';
import { TrainerNotFoundError } from '@domain/errors/trainer-not-found-error';
import { ICapturedPokemonRepository } from '@domain/repositories/captured-pokemon-repository';
import { prisma } from '@infrastructure/database/prisma/prisma-client';
import { Prisma } from '@prisma/client';

interface PrismaCapturedPokemon {
  id: string;
  trainerId: string;
  pokemonName: string;
  imageUrl: string;
  types: string;
  baseExperience: number;
  hp: number;
  attack: number;
  defense: number;
  speed: number;
  isActive: boolean;
  createdAt: Date;
}

export class PrismaCapturedPokemonRepository implements ICapturedPokemonRepository {
  async createIfBelowLimit(
    capturedPokemon: CapturedPokemon,
    maxActivePokemons: number,
  ): Promise<boolean> {
    const { trainerId } = capturedPokemon;

    return prisma.$transaction(
      async (tx) => {
        // Serialize concurrent captures for this trainer before rechecking capacity.
        const [trainer] = await tx.$queryRaw<{ id: string }[]>`
          SELECT "id" FROM "Trainer" WHERE "id" = ${trainerId}
          FOR NO KEY UPDATE
        `;
        if (!trainer) {
          throw new TrainerNotFoundError();
        }

        const active = await this.countActiveByTrainerId(trainerId, tx);
        if (active >= maxActivePokemons) {
          return false;
        }

        await tx.capturedPokemon.create({
          data: {
            id: capturedPokemon.id,
            trainerId,
            pokemonName: capturedPokemon.pokemonName,
            imageUrl: capturedPokemon.imageUrl,
            types: JSON.stringify(capturedPokemon.types),
            baseExperience: capturedPokemon.baseExperience,
            hp: capturedPokemon.hp,
            attack: capturedPokemon.attack,
            defense: capturedPokemon.defense,
            speed: capturedPokemon.speed,
            isActive: capturedPokemon.isActive,
            createdAt: capturedPokemon.createdAt,
          },
          select: { id: true },
        });
        return true;
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted },
    );
  }

  async countActiveByTrainerId(
    trainerId: string,
    db: Prisma.TransactionClient = prisma,
  ): Promise<number> {
    return db.capturedPokemon.count({
      where: {
        trainerId,
        isActive: true,
      },
    });
  }

  async releaseOwnedActive(captureId: string, trainerId: string) {
    const { count } = await prisma.capturedPokemon.updateMany({
      where: { id: captureId, trainerId, isActive: true },
      data: { isActive: false },
    });
    return count === 1;
  }

  async findActiveByTrainerId(trainerId: string): Promise<CapturedPokemon[]> {
    const capturedPokemons = await prisma.capturedPokemon.findMany({
      where: {
        trainerId,
        isActive: true,
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    return capturedPokemons.map((capturedPokemon) =>
      this.toDomain(capturedPokemon),
    );
  }

  private toDomain(capturedPokemon: PrismaCapturedPokemon): CapturedPokemon {
    return new CapturedPokemon({
      id: capturedPokemon.id,
      trainerId: capturedPokemon.trainerId,
      pokemonName: capturedPokemon.pokemonName,
      imageUrl: capturedPokemon.imageUrl,
      types: JSON.parse(capturedPokemon.types) as string[],
      baseExperience: capturedPokemon.baseExperience,
      hp: capturedPokemon.hp,
      attack: capturedPokemon.attack,
      defense: capturedPokemon.defense,
      speed: capturedPokemon.speed,
      isActive: capturedPokemon.isActive,
      createdAt: capturedPokemon.createdAt,
    });
  }
}

import { describe, expect, it, vi } from 'vitest';

import type { IPokeApiGateway } from '@application/gateways/poke-api-gateway';
import { CapturePokemonUseCase } from '@application/use-cases/capture-pokemon';
import { CapturedPokemon } from '@domain/entities/captured-pokemon';
import { Trainer } from '@domain/entities/trainer';
import { PokemonNotFoundError } from '@domain/errors/pokemon-not-found-error';
import { TeamLimitExceededError } from '@domain/errors/team-limit-exceeded-error';
import { TrainerNotFoundError } from '@domain/errors/trainer-not-found-error';
import { InMemoryCapturedPokemonRepository } from '../../mocks/in-memory-captured-pokemon-repository';
import { InMemoryTrainerRepository } from '../../mocks/in-memory-trainer-repository';

const pikachu = {
  name: 'pikachu',
  imageUrl: 'https://example.test/pikachu.png',
  types: ['electric'],
  baseExperience: 112,
  stats: { hp: 35, attack: 55, defense: 40, speed: 90 },
};

function makeCapture(trainerId: string, isActive = true) {
  return new CapturedPokemon({
    trainerId,
    pokemonName: 'onix',
    imageUrl: 'https://example.test/onix.png',
    types: ['rock'],
    baseExperience: 77,
    hp: 35,
    attack: 45,
    defense: 160,
    speed: 70,
    isActive,
  });
}

async function setup(activeCount = 0, extraCaptures = false) {
  const trainer = new Trainer({ name: 'Ash' });
  const trainers = new InMemoryTrainerRepository();
  await trainers.create(trainer);

  const initialCaptures = Array.from({ length: activeCount }, () =>
    makeCapture(trainer.id),
  );
  if (extraCaptures) {
    const other = new Trainer({ name: 'Misty' });
    await trainers.create(other);
    initialCaptures.push(makeCapture(trainer.id, false), makeCapture(other.id));
  }

  const captures = new InMemoryCapturedPokemonRepository(initialCaptures);
  const findByName = vi.fn<IPokeApiGateway['findByName']>();
  findByName.mockResolvedValue(pikachu);

  return {
    input: { trainerId: trainer.id, pokemonName: pikachu.name },
    captures,
    findByName,
    useCase: new CapturePokemonUseCase(trainers, captures, { findByName }),
  };
}

describe('CapturePokemonUseCase', () => {
  it('fills the sixth slot and saves the Pokemon for the trainer', async () => {
    const { useCase, captures, input, findByName } = await setup(5);

    const capture = await useCase.execute(input);

    expect(findByName).toHaveBeenCalledWith(input.pokemonName);
    expect(capture).toMatchObject({
      trainerId: input.trainerId,
      pokemonName: pikachu.name,
      imageUrl: pikachu.imageUrl,
      types: pikachu.types,
      baseExperience: pikachu.baseExperience,
      ...pikachu.stats,
      isActive: true,
    });
    const team = await captures.findActiveByTrainerId(input.trainerId);
    expect(team).toHaveLength(6);
    expect(team).toContain(capture);
  });

  it('rejects a seventh active capture before calling the gateway', async () => {
    const { useCase, captures, input, findByName } = await setup(6);

    await expect(useCase.execute(input)).rejects.toBeInstanceOf(
      TeamLimitExceededError,
    );

    expect(findByName).not.toHaveBeenCalled();
    expect(await captures.countActiveByTrainerId(input.trainerId)).toBe(6);
  });

  it('excludes inactive captures and other trainers from the limit', async () => {
    const { useCase, captures, input } = await setup(5, true);

    await useCase.execute(input);

    expect(await captures.countActiveByTrainerId(input.trainerId)).toBe(6);
  });

  it('rejects a missing trainer before calling the gateway', async () => {
    const { useCase, input, findByName } = await setup();
    const trainerId = crypto.randomUUID();

    await expect(
      useCase.execute({ ...input, trainerId }),
    ).rejects.toBeInstanceOf(TrainerNotFoundError);

    expect(findByName).not.toHaveBeenCalled();
  });

  it('leaves the team unchanged when the Pokemon does not exist', async () => {
    const { useCase, captures, input, findByName } = await setup();
    findByName.mockResolvedValue(null);

    await expect(useCase.execute(input)).rejects.toBeInstanceOf(
      PokemonNotFoundError,
    );

    expect(await captures.countActiveByTrainerId(input.trainerId)).toBe(0);
  });

  it('rejects a capture if the repository reports that the last slot was taken', async () => {
    const { useCase, captures, input } = await setup(5);
    vi.spyOn(captures, 'createIfBelowLimit').mockResolvedValueOnce(false);

    await expect(useCase.execute(input)).rejects.toBeInstanceOf(
      TeamLimitExceededError,
    );
  });
});

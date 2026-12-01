import { CapturedPokemon } from '@domain/entities/captured-pokemon';
import type { ICapturedPokemonRepository } from '@domain/repositories/captured-pokemon-repository';

export class InMemoryCapturedPokemonRepository implements ICapturedPokemonRepository {
  constructor(private captures: CapturedPokemon[] = []) {
    this.captures = [...captures];
  }

  private activeTeam(trainerId: string) {
    return this.captures.filter(
      (capture) => capture.trainerId === trainerId && capture.isActive,
    );
  }

  async createIfBelowLimit(capture: CapturedPokemon, maxActive: number) {
    if (this.activeTeam(capture.trainerId).length >= maxActive) {
      return false;
    }
    this.captures.push(capture);
    return true;
  }

  async countActiveByTrainerId(trainerId: string) {
    return this.activeTeam(trainerId).length;
  }

  async findActiveByTrainerId(trainerId: string) {
    return this.activeTeam(trainerId);
  }

  async releaseOwnedActive(captureId: string, trainerId: string) {
    const index = this.captures.findIndex(
      (capture) =>
        capture.id === captureId &&
        capture.trainerId === trainerId &&
        capture.isActive,
    );
    if (index === -1) {
      return false;
    }

    const capture = this.captures[index];
    this.captures[index] = new CapturedPokemon({
      id: capture.id,
      trainerId: capture.trainerId,
      pokemonName: capture.pokemonName,
      imageUrl: capture.imageUrl,
      types: capture.types,
      baseExperience: capture.baseExperience,
      hp: capture.hp,
      attack: capture.attack,
      defense: capture.defense,
      speed: capture.speed,
      createdAt: capture.createdAt,
      isActive: false,
    });
    return true;
  }
}

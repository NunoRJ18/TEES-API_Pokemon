import { CapturedPokemon } from '@domain/entities/captured-pokemon';

export interface ICapturedPokemonRepository {
  createIfBelowLimit(
    capturedPokemon: CapturedPokemon,
    maxActivePokemons: number,
  ): Promise<boolean>;
  countActiveByTrainerId(trainerId: string): Promise<number>;
  findActiveByTrainerId(trainerId: string): Promise<CapturedPokemon[]>;
  releaseOwnedActive(captureId: string, trainerId: string): Promise<boolean>;
}

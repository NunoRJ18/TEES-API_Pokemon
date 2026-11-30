import { NotFoundError } from '@domain/errors/not-found-error';
import type { ICapturedPokemonRepository } from '@domain/repositories/captured-pokemon-repository';

export class ReleasePokemonUseCase {
  constructor(private readonly captures: ICapturedPokemonRepository) {}

  async execute(trainerId: string, captureId: string): Promise<void> {
    if (!(await this.captures.releaseOwnedActive(captureId, trainerId))) {
      throw new NotFoundError('Captura');
    }
  }
}

import type { Request, Response } from 'express';

import type { CapturePokemonUseCase } from '@application/use-cases/capture-pokemon';
import type { ReleasePokemonUseCase } from '@application/use-cases/release-pokemon';
import { toCapturedPokemonDto } from '@infrastructure/http/dtos/captured-pokemon-dto';
import { authenticatedTrainerId } from '@infrastructure/http/middlewares/authenticate';

export class MeTeamController {
  constructor(
    private readonly capturePokemon: CapturePokemonUseCase,
    private readonly releasePokemon: ReleasePokemonUseCase,
  ) {}

  async capture(req: Request, res: Response): Promise<Response> {
    const capturedPokemon = await this.capturePokemon.execute({
      trainerId: authenticatedTrainerId(req),
      pokemonName: req.body.pokemonName,
    });

    return res.status(201).json({
      message: 'Pokémon capturado com sucesso!',
      data: toCapturedPokemonDto(capturedPokemon),
    });
  }

  async release(req: Request, res: Response): Promise<Response> {
    await this.releasePokemon.execute(
      authenticatedTrainerId(req),
      String(req.params.captureId),
    );

    return res.status(204).end();
  }
}

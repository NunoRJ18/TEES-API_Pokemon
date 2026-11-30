import { CapturePokemonUseCase } from '@application/use-cases/capture-pokemon';
import { ReleasePokemonUseCase } from '@application/use-cases/release-pokemon';
import { PrismaCapturedPokemonRepository } from '@infrastructure/database/prisma/prisma-captured-pokemon-repository';
import { PrismaTrainerRepository } from '@infrastructure/database/prisma/prisma-trainer-repository';
import { MeTeamController } from '@infrastructure/http/controllers/me-team-controller';
import { PokeApiProvider } from '@infrastructure/providers/poke-api-provider';

export function makeMeTeamController(): MeTeamController {
  const captures = new PrismaCapturedPokemonRepository();

  return new MeTeamController(
    new CapturePokemonUseCase(
      new PrismaTrainerRepository(),
      captures,
      new PokeApiProvider(),
    ),
    new ReleasePokemonUseCase(captures),
  );
}

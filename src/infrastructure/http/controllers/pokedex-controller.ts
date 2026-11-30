import { SearchPokedexUseCase } from '@application/use-cases/search-pokedex';
import type { searchPokedexQuerySchema } from '@infrastructure/http/validation/pokedex-schemas';
import { Request, Response } from 'express';
import type { z } from 'zod';

export class PokedexController {
  constructor(private readonly searchPokedexUseCase: SearchPokedexUseCase) {}

  async search(_req: Request, res: Response): Promise<Response> {
    const { name } = res.locals.validatedQuery as z.infer<
      typeof searchPokedexQuerySchema
    >;

    const pokemon = await this.searchPokedexUseCase.execute(name);

    return res.status(200).json({
      data: pokemon,
    });
  }
}

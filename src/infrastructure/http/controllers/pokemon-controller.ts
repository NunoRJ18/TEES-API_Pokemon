import { Request, Response } from 'express';
import { CreatePokemonUseCase } from '@application/use-cases/create-pokemon';
import { ListPokemonsUseCase } from '@application/use-cases/list-pokemons';
import { FindPokemonByIdUseCase } from '@application/use-cases/find-pokemon-by-id';
import { UpdatePokemonUseCase } from '@application/use-cases/update-pokemon';
import type { listPokemonsQuerySchema } from '@infrastructure/http/validation/pokemon-schemas';
import type { z } from 'zod';
import { DeletePokemonUseCase } from '@application/use-cases/delete-pokemon';

export class PokemonController {
  constructor(
    private createPokemonUseCase: CreatePokemonUseCase,
    private listPokemonsUseCase: ListPokemonsUseCase,
    private findPokemonByIdUseCase: FindPokemonByIdUseCase,
    private updatePokemonUseCase: UpdatePokemonUseCase,
    private deletePokemonUseCase: DeletePokemonUseCase,
  ) {}

  async create(req: Request, res: Response): Promise<Response> {
    const { id, name, type, level, evolution } = req.body;

    const pokemon = await this.createPokemonUseCase.execute({
      id,
      name,
      type,
      level,
      evolution,
    });

    return res.status(201).json({
      message: 'Pokémon criado com sucesso!',
      data: {
        id: pokemon.id,
        name: pokemon.name,
        type: pokemon.type,
        level: pokemon.level,
        evolution: pokemon.evolution,
      },
    });
  }

  async list(_req: Request, res: Response): Promise<Response> {
    const { type } = res.locals.validatedQuery as z.infer<
      typeof listPokemonsQuerySchema
    >;
    const pokemons = await this.listPokemonsUseCase.execute(type);

    const formattedPokemons = pokemons.map((pokemon) => ({
      id: pokemon.id,
      name: pokemon.name,
      type: pokemon.type,
      level: pokemon.level,
      evolution: pokemon.evolution,
    }));

    return res.status(200).json({ data: formattedPokemons });
  }

  async findById(req: Request, res: Response): Promise<Response> {
    const id = String(req.params.id);

    const pokemon = await this.findPokemonByIdUseCase.execute(id);

    if (!pokemon) {
      return res.status(404).json({
        message: 'Pokémon não encontrado!',
      });
    }

    return res.status(200).json({
      data: {
        id: pokemon.id,
        name: pokemon.name,
        type: pokemon.type,
        level: pokemon.level,
        evolution: pokemon.evolution,
      },
    });
  }

  async update(req: Request, res: Response): Promise<Response> {
    const id = String(req.params.id);
    const { name, type, level, evolution } = req.body;

    const pokemon = await this.updatePokemonUseCase.execute(id, {
      name,
      type,
      level,
      evolution,
    });

    if (!pokemon) {
      return res.status(404).json({
        message: 'Pokémon não encontrado!',
      });
    }

    return res.status(200).json({
      message: 'Pokémon atualizado com sucesso!',
      data: {
        id: pokemon.id,
        name: pokemon.name,
        type: pokemon.type,
        level: pokemon.level,
        evolution: pokemon.evolution,
      },
    });
  }

  async delete(req: Request, res: Response): Promise<Response> {
    const id = String(req.params.id);

    const deleted = await this.deletePokemonUseCase.execute(id);

    if (!deleted) {
      return res.status(404).json({
        message: 'Pokémon não encontrado!',
      });
    }

    return res.status(200).json({
      message: 'Pokémon removido com sucesso!',
    });
  }
}

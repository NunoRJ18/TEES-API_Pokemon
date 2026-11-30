import { CapturePokemonUseCase } from '@application/use-cases/capture-pokemon';
import type { ChangeTrainerRoleUseCase } from '@application/use-cases/change-trainer-role';
import { CreateTrainerUseCase } from '@application/use-cases/create-trainer';
import { ListTrainerTeamUseCase } from '@application/use-cases/list-trainer-team';
import { Trainer } from '@domain/entities/trainer';
import { ForbiddenError } from '@domain/errors/forbidden-error';
import { toCapturedPokemonDto } from '@infrastructure/http/dtos/captured-pokemon-dto';
import { authenticatedTrainerId } from '@infrastructure/http/middlewares/authenticate';
import { Request, Response } from 'express';

export class TrainerController {
  constructor(
    private readonly createTrainerUseCase: CreateTrainerUseCase,
    private readonly capturePokemonUseCase: CapturePokemonUseCase,
    private readonly listTrainerTeamUseCase: ListTrainerTeamUseCase,
    private readonly changeTrainerRoleUseCase: ChangeTrainerRoleUseCase,
  ) {}

  async create(req: Request, res: Response): Promise<Response> {
    const { name } = req.body;

    const trainer = await this.createTrainerUseCase.execute({ name });

    return res.status(201).json({
      message: 'Treinador criado com sucesso!',
      data: this.formatTrainer(trainer),
    });
  }

  async capture(req: Request, res: Response): Promise<Response> {
    const trainerId = authenticatedTrainerId(req);
    if (req.params.trainerId !== trainerId) {
      throw new ForbiddenError();
    }

    const { pokemonName } = req.body;

    const capturedPokemon = await this.capturePokemonUseCase.execute({
      trainerId,
      pokemonName,
    });

    return res.status(201).json({
      message: 'Pokémon capturado com sucesso!',
      data: toCapturedPokemonDto(capturedPokemon),
    });
  }

  async team(req: Request, res: Response): Promise<Response> {
    const trainerId = String(req.params.trainerId);

    const team = await this.listTrainerTeamUseCase.execute(trainerId);

    return res.status(200).json({
      data: team.map(toCapturedPokemonDto),
    });
  }

  async changeRole(req: Request, res: Response): Promise<Response> {
    if (!req.user?.role) {
      throw new ForbiddenError();
    }

    const trainer = await this.changeTrainerRoleUseCase.execute(
      { id: req.user.id, role: req.user.role },
      String(req.params.id),
      req.body.role,
    );

    return res.status(200).json({
      data: { ...this.formatTrainer(trainer), role: trainer.role },
    });
  }

  private formatTrainer(trainer: Trainer) {
    return {
      id: trainer.id,
      name: trainer.name,
      createdAt: trainer.createdAt,
    };
  }
}

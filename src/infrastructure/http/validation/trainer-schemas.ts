import { z } from 'zod';

import { TRAINER_ROLES } from '@domain/entities/trainer-role';

export const changeTrainerRoleParamsSchema = z.object({
  id: z.uuid('ID do treinador deve ser um UUID válido'),
});

export const changeTrainerRoleBodySchema = z.object({
  role: z.enum(TRAINER_ROLES),
});

export const trainerIdParamsSchema = z.object({
  trainerId: z.string().uuid('ID do treinador deve ser um UUID válido'),
});

export const captureIdParamsSchema = z.object({
  captureId: z.uuid('ID da captura deve ser um UUID válido'),
});

export const createTrainerBodySchema = z.object({
  name: z.string().trim().min(1, 'Nome do treinador é obrigatório'),
});

export const capturePokemonBodySchema = z.object({
  pokemonName: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, 'Nome do Pokémon é obrigatório'),
});

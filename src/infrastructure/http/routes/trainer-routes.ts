import { Router } from 'express';

import {
  capturePokemonBodySchema,
  changeTrainerRoleBodySchema,
  changeTrainerRoleParamsSchema,
  createTrainerBodySchema,
  trainerIdParamsSchema,
} from '@infrastructure/http/validation/trainer-schemas';
import { validateRequest } from '@infrastructure/http/validation/validate-request';
import { authenticate } from '@main/factories/makeAuthController.factory';
import {
  makeTrainerController,
  requireRoleChangePermission,
} from '@main/factories/makeTrainerController.factory';

const trainerRoutes = Router();
const trainerController = makeTrainerController();

trainerRoutes.post(
  '/',
  validateRequest({ body: createTrainerBodySchema }),
  (req, res) => {
    /*
    #swagger.path = '/api/v1/trainers'
    #swagger.tags = ['Trainers']
    #swagger.summary = 'Cria um novo treinador'
    #swagger.description = 'Endpoint para cadastrar treinadores no banco de dados.'
    #swagger.requestBody = {
      required: true,
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/CreateTrainerDto' }
        }
      }
    }
    #swagger.responses[201] = {
      description: 'Treinador criado com sucesso.',
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              message: {
                type: 'string',
                example: 'Treinador criado com sucesso!'
              },
              data: { $ref: '#/components/schemas/Trainer' }
            }
          }
        }
      }
    }
    #swagger.responses[400] = {
      description: 'Payload inválido.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/ErrorResponse' }
        }
      }
    }
  */
    return trainerController.create(req, res);
  },
);

trainerRoutes.post(
  '/:trainerId/captures',
  authenticate,
  validateRequest({
    params: trainerIdParamsSchema,
    body: capturePokemonBodySchema,
  }),
  (req, res) => {
    /*
    #swagger.path = '/api/v1/trainers/{trainerId}/captures'
    #swagger.tags = ['Trainers']
    #swagger.summary = 'Captura um Pokémon'
    #swagger.security = [{ bearerAuth: [] }]
    #swagger.description = 'Captura um Pokémon. Envie Bearer token do próprio treinador indicado no caminho.'
    #swagger.parameters['trainerId'] = {
      in: 'path',
      description: 'ID do treinador',
      required: true,
      schema: { type: 'string' }
    }
    #swagger.requestBody = {
      required: true,
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/CapturePokemonDto' }
        }
      }
    }
    #swagger.responses[201] = {
      description: 'Pokémon capturado com sucesso.',
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              message: {
                type: 'string',
                example: 'Pokémon capturado com sucesso!'
              },
              data: { $ref: '#/components/schemas/CapturedPokemon' }
            }
          }
        }
      }
    }
    #swagger.responses[400] = {
      description: 'Payload inválido ou limite de 6 Pokémons atingido.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/ErrorResponse' }
        }
      }
    }
    #swagger.responses[401] = { description: 'Token ausente ou inválido.' }
    #swagger.responses[403] = { description: 'O token pertence a outro treinador.' }
    #swagger.responses[404] = {
      description: 'Treinador ou Pokémon não encontrado.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/ErrorResponse' }
        }
      }
    }
  */
    return trainerController.capture(req, res);
  },
);

trainerRoutes.get(
  '/:trainerId/team',
  validateRequest({ params: trainerIdParamsSchema }),
  (req, res) => {
    /*
    #swagger.path = '/api/v1/trainers/{trainerId}/team'
    #swagger.tags = ['Trainers']
    #swagger.summary = 'Lista o time atual do treinador'
    #swagger.description = 'Endpoint para listar Pokémons ativos no time do treinador.'
    #swagger.parameters['trainerId'] = {
      in: 'path',
      description: 'ID do treinador',
      required: true,
      schema: { type: 'string' }
    }
    #swagger.responses[200] = {
      description: 'Time atual retornado com sucesso.',
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              data: {
                type: 'array',
                items: { $ref: '#/components/schemas/CapturedPokemon' }
              }
            }
          }
        }
      }
    }
    #swagger.responses[404] = {
      description: 'Treinador não encontrado.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/ErrorResponse' }
        }
      }
    }
  */
    return trainerController.team(req, res);
  },
);

trainerRoutes.patch(
  '/:id/role',
  authenticate,
  requireRoleChangePermission,
  validateRequest({
    params: changeTrainerRoleParamsSchema,
    body: changeTrainerRoleBodySchema,
  }),
  (req, res) => {
    /*
    #swagger.path = '/api/v1/trainers/{id}/role'
    #swagger.tags = ['Trainers']
    #swagger.summary = 'Altera o papel de outro treinador'
    #swagger.security = [{ bearerAuth: [] }]
    #swagger.description = 'Requer Bearer token de GYM_LEADER ou ADMIN. Apenas ADMIN pode conceder ou remover o papel ADMIN.'
    #swagger.parameters['id'] = { in: 'path', required: true, description: 'ID do treinador alvo.', schema: { type: 'string', format: 'uuid' } }
    #swagger.requestBody = { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/ChangeTrainerRoleDto' } } } }
    #swagger.responses[200] = { description: 'Papel atualizado.', content: { 'application/json': { schema: { type: 'object', required: ['data'], properties: { data: { $ref: '#/components/schemas/TrainerWithRole' } } } } } }
    #swagger.responses[400] = { description: 'ID ou papel inválido.', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
    #swagger.responses[401] = { description: 'Token ausente ou inválido.', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
    #swagger.responses[403] = { description: 'Papel insuficiente para esta alteração.', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
    #swagger.responses[404] = { description: 'Treinador alvo não encontrado.', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
    #swagger.responses[409] = { description: 'Papéis alterados por outra requisição. Tente novamente.', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
    #swagger.responses[429] = { description: 'Limite de requisições atingido.', headers: { 'Retry-After': { description: 'Tempo de espera em segundos.', schema: { type: 'integer' } } }, content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
    */
    return trainerController.changeRole(req, res);
  },
);

export { trainerRoutes };

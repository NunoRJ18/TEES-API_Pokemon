import { Router } from 'express';

import {
  captureIdParamsSchema,
  capturePokemonBodySchema,
} from '@infrastructure/http/validation/trainer-schemas';
import { validateRequest } from '@infrastructure/http/validation/validate-request';
import { authenticate } from '@main/factories/makeAuthController.factory';
import { makeMeTeamController } from '@main/factories/makeMeTeamController.factory';

const meRoutes = Router();
const meTeamController = makeMeTeamController();

meRoutes.post(
  '/team/catch',
  authenticate,
  validateRequest({ body: capturePokemonBodySchema }),
  (req, res) => {
    /*
    #swagger.path = '/api/v1/me/team/catch'
    #swagger.tags = ['My Team']
    #swagger.summary = 'Captura para o treinador autenticado'
    #swagger.security = [{ bearerAuth: [] }]
    #swagger.requestBody = { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CapturePokemonDto' } } } }
    #swagger.responses[201] = { description: 'Pokémon capturado.', content: { 'application/json': { schema: { type: 'object', properties: { message: { type: 'string' }, data: { $ref: '#/components/schemas/CapturedPokemon' } } } } } }
    #swagger.responses[400] = { description: 'Nome inválido ou time com seis Pokémon.', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
    #swagger.responses[401] = { description: 'Token ausente, inválido ou expirado.', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
    #swagger.responses[404] = { description: 'Treinador ou Pokémon não encontrado.', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
    #swagger.responses[429] = { description: 'Limite de requisições atingido.', headers: { 'Retry-After': { description: 'Tempo de espera em segundos.', schema: { type: 'integer' } } }, content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
    */
    return meTeamController.capture(req, res);
  },
);

meRoutes.delete(
  '/team/:captureId',
  authenticate,
  validateRequest({ params: captureIdParamsSchema }),
  (req, res) => {
    /*
    #swagger.path = '/api/v1/me/team/{captureId}'
    #swagger.tags = ['My Team']
    #swagger.summary = 'Solta uma captura pertencente ao treinador'
    #swagger.security = [{ bearerAuth: [] }]
    #swagger.parameters['captureId'] = { in: 'path', required: true, description: 'ID da captura.', schema: { type: 'string', format: 'uuid' } }
    #swagger.responses[204] = { description: 'Captura desativada.' }
    #swagger.responses[400] = { description: 'ID inválido.', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
    #swagger.responses[401] = { description: 'Token ausente, inválido ou expirado.', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
    #swagger.responses[404] = { description: 'Captura ativa do treinador não encontrada.', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
    #swagger.responses[429] = { description: 'Limite de requisições atingido.', headers: { 'Retry-After': { description: 'Tempo de espera em segundos.', schema: { type: 'integer' } } }, content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
    */
    return meTeamController.release(req, res);
  },
);

export { meRoutes };

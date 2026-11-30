import cookieParser from 'cookie-parser';
import { Router } from 'express';

import {
  loginTrainerBodySchema,
  registerTrainerBodySchema,
} from '@infrastructure/http/validation/auth-schemas';
import { validateRequest } from '@infrastructure/http/validation/validate-request';
import { makeAuthController } from '@main/factories/makeAuthController.factory';

const authRoutes = Router();
const authController = makeAuthController();

authRoutes.use((_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

authRoutes.post(
  '/register',
  validateRequest({ body: registerTrainerBodySchema }),
  (req, res) => {
    /*
    #swagger.path = '/api/v1/auth/register'
    #swagger.tags = ['Auth']
    #swagger.summary = 'Cadastra um treinador'
    #swagger.requestBody = { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/RegisterTrainerDto' } } } }
    #swagger.responses[201] = { description: 'Treinador cadastrado.', content: { 'application/json': { schema: { type: 'object', required: ['data'], properties: { data: { $ref: '#/components/schemas/AuthTrainer' } } } } } }
    #swagger.responses[400] = { description: 'Dados inválidos.', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
    #swagger.responses[409] = { description: 'E-mail já cadastrado.', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
    #swagger.responses[429] = { description: 'Limite de requisições atingido.', headers: { 'Retry-After': { description: 'Tempo de espera em segundos.', schema: { type: 'integer' } } }, content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
    */
    return authController.register(req, res);
  },
);

authRoutes.post(
  '/login',
  validateRequest({ body: loginTrainerBodySchema }),
  (req, res) => {
    /*
    #swagger.path = '/api/v1/auth/login'
    #swagger.tags = ['Auth']
    #swagger.summary = 'Emite o JWT e o cookie de renovação'
    #swagger.requestBody = { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginTrainerDto' } } } }
    #swagger.responses[200] = { description: 'Login realizado.', headers: { 'Set-Cookie': { description: 'Refresh token no cookie HttpOnly.', schema: { type: 'string' } } }, content: { 'application/json': { schema: { type: 'object', required: ['data'], properties: { data: { allOf: [{ $ref: '#/components/schemas/AccessTokenDto' }, { type: 'object', required: ['trainer'], properties: { trainer: { $ref: '#/components/schemas/AuthTrainer' } } }] } } } } } }
    #swagger.responses[400] = { description: 'Dados inválidos.', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
    #swagger.responses[401] = { description: 'Credenciais inválidas.', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
    #swagger.responses[429] = { description: 'Limite de requisições atingido.', headers: { 'Retry-After': { description: 'Tempo de espera em segundos.', schema: { type: 'integer' } } }, content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
    */
    return authController.login(req, res);
  },
);

authRoutes.post('/refresh-token', cookieParser(), (req, res) => {
  /*
  #swagger.path = '/api/v1/auth/refresh-token'
  #swagger.tags = ['Auth']
  #swagger.summary = 'Renova a sessão com o cookie recebido no login'
  #swagger.security = [{ refreshCookie: [] }]
  #swagger.description = 'Faça login na mesma origem para que o navegador grave o cookie. Envie um corpo JSON vazio. A resposta substitui o cookie anterior.'
  #swagger.requestBody = { required: true, content: { 'application/json': { schema: { type: 'object', example: {} } } } }
  #swagger.responses[200] = { description: 'Sessão renovada.', headers: { 'Set-Cookie': { description: 'Refresh token no cookie HttpOnly.', schema: { type: 'string' } } }, content: { 'application/json': { schema: { type: 'object', required: ['data'], properties: { data: { $ref: '#/components/schemas/AccessTokenDto' } } } } } }
  #swagger.responses[401] = { description: 'Cookie ausente, inválido ou expirado.', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
  #swagger.responses[415] = { description: 'Content-Type precisa ser application/json.', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
  #swagger.responses[429] = { description: 'Limite de requisições atingido.', headers: { 'Retry-After': { description: 'Tempo de espera em segundos.', schema: { type: 'integer' } } }, content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
  */
  return authController.refresh(req, res);
});

export { authRoutes };

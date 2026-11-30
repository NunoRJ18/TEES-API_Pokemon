import cors from 'cors';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';

import { AppError } from '@domain/errors/app-error';

export function createSecurityMiddlewares(
  allowedOrigins: string[],
  isProduction: boolean,
) {
  const securityHeaders = helmet({
    strictTransportSecurity: isProduction,
    contentSecurityPolicy: {
      directives: {
        'upgrade-insecure-requests': isProduction ? [] : null,
      },
    },
  });

  const apiCors = cors({
    origin: allowedOrigins,
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization'],
    methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  });

  const rateLimitDefaults = {
    standardHeaders: 'draft-8',
    legacyHeaders: false,
  } as const;

  const apiRateLimiter = rateLimit({
    ...rateLimitDefaults,
    windowMs: 15 * 60 * 1000,
    limit: 100,
    handler: (_req, _res, next) =>
      next(
        new AppError(
          'Limite de requisicoes atingido. Tente novamente mais tarde.',
          429,
        ),
      ),
  });

  const authRateLimiter = rateLimit({
    ...rateLimitDefaults,
    windowMs: 5 * 60 * 1000,
    limit: 5,
    handler: (_req, _res, next) =>
      next(
        new AppError(
          'Limite de tentativas de autenticacao atingido. Tente novamente mais tarde.',
          429,
        ),
      ),
  });

  return { securityHeaders, apiCors, apiRateLimiter, authRateLimiter };
}

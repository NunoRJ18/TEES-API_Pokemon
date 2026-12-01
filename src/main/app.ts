import { env } from '@main/config/env';
import express from 'express';

import { errorHandler } from '@infrastructure/http/middlewares/error-handler';
import { createSecurityMiddlewares } from '@infrastructure/http/middlewares/security';
import { routes } from '@infrastructure/http/routes';
import { healthRoutes } from '@infrastructure/http/routes/health-routes';
import { setupSwagger } from '@main/config/swagger';

export function createApp() {
  const app = express();
  app.set('trust proxy', env.TRUST_PROXY_HOPS);
  const { securityHeaders, apiCors, apiRateLimiter, authRateLimiter } =
    createSecurityMiddlewares(env.CORS_ORIGINS, env.NODE_ENV === 'production');

  app.use(securityHeaders);
  app.use(healthRoutes);
  app.use('/api/v1', apiCors, apiRateLimiter);
  app.use('/api/v1/auth', authRateLimiter);
  app.use(express.json());

  setupSwagger(app);

  app.use('/', routes);
  app.use(errorHandler);

  return app;
}

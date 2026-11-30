import { env } from '@main/config/env';
import express from 'express';

import { errorHandler } from '@infrastructure/http/middlewares/error-handler';
import { createSecurityMiddlewares } from '@infrastructure/http/middlewares/security';
import { routes } from '@infrastructure/http/routes';
import { setupSwagger } from '@main/config/swagger';

const app = express();
const { securityHeaders, apiCors, apiRateLimiter, authRateLimiter } =
  createSecurityMiddlewares(env.CORS_ORIGINS, env.NODE_ENV === 'production');

app.use(securityHeaders);
app.use('/api/v1', apiCors, apiRateLimiter);
app.use('/api/v1/auth', authRateLimiter);
app.use(express.json());

setupSwagger(app);

app.use('/', routes);

app.use(errorHandler);

const { PORT } = env;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Swagger running on http://localhost:${PORT}/api/docs`);
});

import { TrainerSessionService } from '@application/services/trainer-session-service';
import { LoginTrainerUseCase } from '@application/use-cases/login-trainer';
import { RegisterTrainerUseCase } from '@application/use-cases/register-trainer';
import { PrismaRefreshSessionRepository } from '@infrastructure/database/prisma/prisma-refresh-session-repository';
import { PrismaTrainerRepository } from '@infrastructure/database/prisma/prisma-trainer-repository';
import { AuthController } from '@infrastructure/http/controllers/auth-controller';
import { createAuthenticate } from '@infrastructure/http/middlewares/authenticate';
import { BcryptHashProvider } from '@infrastructure/providers/bcrypt-hash-provider';
import { JwtTokenProvider } from '@infrastructure/providers/jwt-token-provider';
import { env } from '@main/config/env';

const accessTokens = new JwtTokenProvider(
  env.JWT_SECRET,
  env.JWT_EXPIRES_IN_SECONDS,
);

export const authenticate = createAuthenticate(accessTokens);

export function makeAuthController(): AuthController {
  const trainers = new PrismaTrainerRepository();
  const passwords = new BcryptHashProvider();
  const sessions = new TrainerSessionService(
    new PrismaRefreshSessionRepository(),
    accessTokens,
    env.REFRESH_TOKEN_TTL_SECONDS,
  );

  return new AuthController(
    new RegisterTrainerUseCase(trainers, passwords),
    new LoginTrainerUseCase(trainers, passwords, sessions),
    sessions,
    env.NODE_ENV === 'production',
  );
}

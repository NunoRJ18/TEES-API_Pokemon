import type { Request, Response } from 'express';

import type {
  SessionTokens,
  TrainerSessionService,
} from '@application/services/trainer-session-service';
import type { LoginTrainerUseCase } from '@application/use-cases/login-trainer';
import type { RegisterTrainerUseCase } from '@application/use-cases/register-trainer';
import { AppError } from '@domain/errors/app-error';
import { UnauthorizedError } from '@domain/errors/unauthorized-error';
import { toTrainerDto } from '@infrastructure/http/dtos/auth-dtos';
import { refreshTokenSchema } from '@infrastructure/http/validation/auth-schemas';

const refreshCookie = 'refreshToken';

export class AuthController {
  constructor(
    private readonly registerTrainer: RegisterTrainerUseCase,
    private readonly loginTrainer: LoginTrainerUseCase,
    private readonly sessions: TrainerSessionService,
    private readonly secureCookies: boolean,
  ) {}

  async register(req: Request, res: Response): Promise<Response> {
    const { name, email, password } = req.body;
    const result = await this.registerTrainer.execute({
      name,
      email,
      password,
    });

    return res.status(201).json({
      data: toTrainerDto(result.trainer, result.email),
    });
  }

  async login(req: Request, res: Response): Promise<Response> {
    const { email, password } = req.body;
    const result = await this.loginTrainer.execute({ email, password });
    this.setRefreshCookie(res, result.tokens);

    return res.status(200).json({
      data: {
        trainer: toTrainerDto(result.trainer, result.email),
        accessToken: result.tokens.accessToken,
        tokenType: 'Bearer',
      },
    });
  }

  async refresh(req: Request, res: Response): Promise<Response> {
    // JSON makes a cross-origin browser request pass through CORS preflight.
    if (!req.is('application/json')) {
      throw new AppError('Use Content-Type: application/json.', 415);
    }

    const token = refreshTokenSchema.safeParse(req.cookies?.[refreshCookie]);
    if (!token.success) {
      throw new UnauthorizedError('Refresh token invalido ou expirado.');
    }

    const tokens = await this.sessions.refresh(token.data);
    this.setRefreshCookie(res, tokens);

    return res.status(200).json({
      data: { accessToken: tokens.accessToken, tokenType: 'Bearer' },
    });
  }

  private setRefreshCookie(res: Response, tokens: SessionTokens): void {
    res.cookie(refreshCookie, tokens.refreshToken, {
      httpOnly: true,
      sameSite: 'strict',
      secure: this.secureCookies,
      path: '/api/v1/auth/refresh-token',
      expires: tokens.refreshExpiresAt,
    });
  }
}

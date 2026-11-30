import { createHash, randomBytes } from 'node:crypto';

import type { AccessTokenProvider } from '@application/gateways/access-token-provider';
import { UnauthorizedError } from '@domain/errors/unauthorized-error';
import type { IRefreshSessionRepository } from '@domain/repositories/refresh-session-repository';

function digest(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export interface SessionTokens {
  accessToken: string;
  refreshToken: string;
  refreshExpiresAt: Date;
}

export class TrainerSessionService {
  constructor(
    private readonly sessions: IRefreshSessionRepository,
    private readonly accessTokens: AccessTokenProvider,
    private readonly refreshTtlSeconds: number,
  ) {}

  async start(trainerId: string): Promise<SessionTokens> {
    const refreshToken = randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + this.refreshTtlSeconds * 1000);

    await this.sessions.create({ trainerId, expiresAt }, digest(refreshToken));

    return {
      accessToken: this.accessTokens.sign(trainerId),
      refreshToken,
      refreshExpiresAt: expiresAt,
    };
  }

  async refresh(token: string): Promise<SessionTokens> {
    const refreshToken = randomBytes(32).toString('hex');
    const session = await this.sessions.rotate(
      digest(token),
      digest(refreshToken),
      new Date(),
    );

    if (!session) {
      throw new UnauthorizedError('Refresh token invalido ou expirado.');
    }

    return {
      accessToken: this.accessTokens.sign(session.trainerId),
      refreshToken,
      refreshExpiresAt: session.expiresAt,
    };
  }
}

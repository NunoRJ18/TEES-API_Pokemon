import { randomUUID } from 'node:crypto';
import { JsonWebTokenError, sign, verify } from 'jsonwebtoken';
import { z } from 'zod';

import type { AccessTokenProvider } from '@application/gateways/access-token-provider';

const issuer = 'pokemon-manager-api';
const audience = 'pokemon-manager-access';
const accessClaims = z.object({
  sub: z.uuid(),
  exp: z.number().int(),
});

export class JwtTokenProvider implements AccessTokenProvider {
  constructor(
    private readonly secret: string,
    private readonly ttlSeconds: number,
  ) {}

  sign(trainerId: string): string {
    return sign({}, this.secret, {
      algorithm: 'HS256',
      subject: trainerId,
      issuer,
      audience,
      expiresIn: this.ttlSeconds,
      jwtid: randomUUID(),
    });
  }

  verify(token: string): string | null {
    try {
      const claims = accessClaims.safeParse(
        verify(token, this.secret, {
          algorithms: ['HS256'],
          issuer,
          audience,
        }),
      );

      return claims.success ? claims.data.sub : null;
    } catch (error) {
      if (error instanceof JsonWebTokenError) {
        return null;
      }
      throw error;
    }
  }
}

import type { Request, RequestHandler } from 'express';

import type { AccessTokenProvider } from '@application/gateways/access-token-provider';
import { UnauthorizedError } from '@domain/errors/unauthorized-error';

export function authenticatedTrainerId(req: Request): string {
  if (!req.user) {
    throw new UnauthorizedError();
  }
  return req.user.id;
}

export function createAuthenticate(
  tokens: AccessTokenProvider,
): RequestHandler {
  return (req, res, next) => {
    const token = /^Bearer +([^\s]+)$/i.exec(
      req.get('authorization') ?? '',
    )?.[1];
    const id = token ? tokens.verify(token) : null;

    if (!id) {
      res.set('WWW-Authenticate', 'Bearer');
      return next(
        new UnauthorizedError('Token de acesso invalido ou ausente.'),
      );
    }

    req.user = { id };
    next();
  };
}

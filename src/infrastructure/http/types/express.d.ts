import type { TrainerRole } from '@domain/entities/trainer-role';
import 'express-serve-static-core';

declare module 'express-serve-static-core' {
  interface Request {
    user?: { id: string; role?: TrainerRole };
  }
}

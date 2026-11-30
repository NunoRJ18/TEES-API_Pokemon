import type { HashProvider } from '@domain/providers/hash-provider';
import { compare, hash, truncates } from 'bcryptjs';

const BCRYPT_COST = 12;

export class BcryptHashProvider implements HashProvider {
  async hash(password: string): Promise<string> {
    if (truncates(password)) {
      throw new RangeError('A senha deve ter no maximo 72 bytes.');
    }

    return hash(password, BCRYPT_COST);
  }

  async compare(password: string, passwordHash: string): Promise<boolean> {
    return !truncates(password) && compare(password, passwordHash);
  }
}

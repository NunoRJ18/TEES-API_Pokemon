import { TrainerSessionService } from '@application/services/trainer-session-service';
import { UnauthorizedError } from '@domain/errors/unauthorized-error';
import type { HashProvider } from '@domain/providers/hash-provider';
import type { ITrainerRepository } from '@domain/repositories/trainer-repository';

interface LoginTrainerInput {
  email: string;
  password: string;
}

export class LoginTrainerUseCase {
  constructor(
    private readonly trainers: ITrainerRepository,
    private readonly passwords: HashProvider,
    private readonly sessions: TrainerSessionService,
  ) {}

  async execute({ email, password }: LoginTrainerInput) {
    const credentials = await this.trainers.findCredentialsByEmail(email);

    if (
      !credentials ||
      !(await this.passwords.compare(password, credentials.passwordHash))
    ) {
      throw new UnauthorizedError('Credenciais invalidas.');
    }

    const tokens = await this.sessions.start(credentials.trainer.id);

    return { trainer: credentials.trainer, email, tokens };
  }
}

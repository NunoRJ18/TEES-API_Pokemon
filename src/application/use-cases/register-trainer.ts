import { Trainer } from '@domain/entities/trainer';
import type { HashProvider } from '@domain/providers/hash-provider';
import type { ITrainerRepository } from '@domain/repositories/trainer-repository';

interface RegisterTrainerInput {
  name: string;
  email: string;
  password: string;
}

export class RegisterTrainerUseCase {
  constructor(
    private readonly trainers: ITrainerRepository,
    private readonly passwords: HashProvider,
  ) {}

  async execute({ name, email, password }: RegisterTrainerInput) {
    const trainer = new Trainer({ name });
    const passwordHash = await this.passwords.hash(password);
    await this.trainers.create(trainer, { email, passwordHash });

    return { trainer, email };
  }
}

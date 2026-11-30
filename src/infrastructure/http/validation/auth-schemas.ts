import { z } from 'zod';

const email = z.string().trim().toLowerCase().pipe(z.email());
const password = z
  .string()
  .refine(
    (value) => Buffer.byteLength(value, 'utf8') <= 72,
    'A senha deve ter no maximo 72 bytes.',
  );

export const loginTrainerBodySchema = z.object({
  email,
  password: password.min(1),
});

export const registerTrainerBodySchema = z.object({
  name: z.string().trim().min(1).max(100),
  email,
  password: password.min(15),
});

export const refreshTokenSchema = z.string().regex(/^[a-f0-9]{64}$/);

import { config } from 'dotenv';
import { z } from 'zod';

config({ quiet: true });

const positiveInteger = z
  .string()
  .regex(/^\d+$/, 'Informe um numero inteiro positivo.')
  .transform(Number)
  .pipe(z.number().int().positive());

const httpOrigin = z
  .string()
  .refine(
    (value) =>
      /^https?:\/\//.test(value) &&
      URL.canParse(value) &&
      new URL(value).origin === value,
    'Informe uma origem HTTP(S) sem caminho ou barra final.',
  );

const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  PORT: positiveInteger.pipe(z.number().max(65535)).prefault('3000'),
  TRUST_PROXY_HOPS: z
    .enum(['0', '1'])
    .default('0')
    .transform((value) => Number(value)),
  DATABASE_URL: z
    .string()
    .refine(
      (value) =>
        /^postgres(?:ql)?:\/\//.test(value) &&
        URL.canParse(value) &&
        Boolean(new URL(value).hostname),
      'Informe uma URL do PostgreSQL com host.',
    ),
  JWT_SECRET: z.string().trim().min(32, 'Use pelo menos 32 caracteres.'),
  JWT_EXPIRES_IN_SECONDS: positiveInteger.prefault('900'),
  REFRESH_TOKEN_TTL_SECONDS: positiveInteger.prefault('604800'),
  CORS_ORIGINS: z
    .string()
    .default('')
    .transform((value) =>
      value
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean),
    )
    .pipe(z.array(httpOrigin)),
});

const configResult = envSchema.safeParse(process.env);

if (!configResult.success) {
  const fields = new Set(
    configResult.error.issues.map((issue) => issue.path[0]),
  );

  throw new Error(
    `Variaveis de ambiente invalidas: ${[...fields].join(', ')}.`,
  );
}

export const env = configResult.data;

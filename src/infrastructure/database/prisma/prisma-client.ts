import { env } from '@main/config/env';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

export const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: env.DATABASE_URL,
    connectionTimeoutMillis: 3_000,
  }),
  log: env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
});

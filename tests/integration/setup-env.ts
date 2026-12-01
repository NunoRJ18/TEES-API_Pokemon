import { randomBytes } from 'node:crypto';

import { inject } from 'vitest';

process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = inject('testDatabaseUrl');
process.env.JWT_SECRET = randomBytes(32).toString('hex');
process.env.JWT_EXPIRES_IN_SECONDS = '900';
process.env.REFRESH_TOKEN_TTL_SECONDS = '604800';
process.env.CORS_ORIGINS = '';
process.env.PORT = '3000';
process.env.TRUST_PROXY_HOPS = '0';

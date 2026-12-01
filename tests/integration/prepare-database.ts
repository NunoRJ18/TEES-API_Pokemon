import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

import type { TestProject } from 'vitest/node';

declare module 'vitest' {
  interface ProvidedContext {
    testDatabaseUrl: string;
  }
}

export default function prepareDatabase(project: TestProject) {
  const databaseUrl =
    process.env.TEST_DATABASE_URL ??
    'postgresql://pokemon_test:pokemon_test@127.0.0.1:55432/pokemon_manager_test';
  const url = URL.canParse(databaseUrl) ? new URL(databaseUrl) : null;
  if (
    !url ||
    !['postgresql:', 'postgres:'].includes(url.protocol) ||
    !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) ||
    !/^\/[a-z0-9_]+_test$/.test(url.pathname)
  ) {
    throw new Error(
      'TEST_DATABASE_URL must point to a local PostgreSQL database ending in _test.',
    );
  }

  execFileSync(
    process.execPath,
    [resolve('node_modules/prisma/build/index.js'), 'migrate', 'deploy'],
    {
      env: {
        ...process.env,
        DATABASE_URL: databaseUrl,
        DATABASE_URL_UNPOOLED: databaseUrl,
      },
      stdio: 'inherit',
      timeout: 30_000,
    },
  );
  project.provide('testDatabaseUrl', databaseUrl);
}

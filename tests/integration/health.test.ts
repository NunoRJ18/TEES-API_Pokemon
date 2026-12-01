import request from 'supertest';
import { afterAll, afterEach, describe, expect, it, vi } from 'vitest';

import { prisma } from '@infrastructure/database/prisma/prisma-client';
import { createApp } from '@main/app';

afterEach(() => {
  vi.restoreAllMocks();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('Production healthcheck', () => {
  it('reports a healthy service when PostgreSQL responds', async () => {
    const response = await request(createApp()).get('/health').expect(200);

    expect(response.body).toEqual({
      status: 'healthy',
      database: 'connected',
    });
    expect(response.headers['cache-control']).toBe('no-store');
    expect(response.headers.ratelimit).toBeUndefined();
  });

  it('reports a database outage without exposing the error details', async () => {
    vi.spyOn(prisma, '$queryRaw').mockRejectedValueOnce(
      new Error('Internal connection error for test'),
    );

    const response = await request(createApp()).get('/health').expect(503);

    expect(response.body).toEqual({
      status: 'unhealthy',
      database: 'disconnected',
    });
  });
});

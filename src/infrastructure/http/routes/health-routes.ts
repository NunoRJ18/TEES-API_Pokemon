import { Router } from 'express';

import { prisma } from '@infrastructure/database/prisma/prisma-client';

const healthRoutes = Router();

healthRoutes.get('/health', async (_req, res) => {
  res.set('Cache-Control', 'no-store');

  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({ status: 'healthy', database: 'connected' });
  } catch {
    res.status(503).json({ status: 'unhealthy', database: 'disconnected' });
  }
});

export { healthRoutes };

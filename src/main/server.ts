import { prisma } from '@infrastructure/database/prisma/prisma-client';
import { createApp } from '@main/app';
import { env } from '@main/config/env';

const app = createApp();
const { PORT } = env;

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Swagger running on http://localhost:${PORT}/api/docs`);
});

let shuttingDown = false;

async function shutdown(signal: NodeJS.Signals) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`Received ${signal}. Closing HTTP server and database.`);

  const deadline = setTimeout(() => {
    console.error('Shutdown timed out.');
    process.exit(1);
  }, 8_000);

  try {
    try {
      await new Promise<void>((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      });
    } finally {
      await prisma.$disconnect();
    }
    console.log('Shutdown complete.');
  } catch (error) {
    console.error('Shutdown failed:', error);
    process.exitCode = 1;
  } finally {
    clearTimeout(deadline);
  }
}

process.on('SIGTERM', () => void shutdown('SIGTERM'));
process.on('SIGINT', () => void shutdown('SIGINT'));

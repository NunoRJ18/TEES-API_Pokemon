import type {
  IRefreshSessionRepository,
  RefreshSession,
} from '@domain/repositories/refresh-session-repository';
import { prisma } from '@infrastructure/database/prisma/prisma-client';

export class PrismaRefreshSessionRepository implements IRefreshSessionRepository {
  async create(session: RefreshSession, tokenHash: string): Promise<void> {
    await prisma.refreshSession.create({
      data: { ...session, tokenHash },
      select: { id: true },
    });
  }

  async rotate(tokenHash: string, nextTokenHash: string, now: Date) {
    const [session] = await prisma.refreshSession.updateManyAndReturn({
      where: { tokenHash, expiresAt: { gt: now } },
      data: { tokenHash: nextTokenHash },
      select: { trainerId: true, expiresAt: true },
    });

    return session ?? null;
  }
}

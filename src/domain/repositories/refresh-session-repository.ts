export interface RefreshSession {
  trainerId: string;
  expiresAt: Date;
}

export interface IRefreshSessionRepository {
  create(session: RefreshSession, tokenHash: string): Promise<void>;
  rotate(
    tokenHash: string,
    nextTokenHash: string,
    now: Date,
  ): Promise<RefreshSession | null>;
}

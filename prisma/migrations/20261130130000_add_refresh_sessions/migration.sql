CREATE TABLE "RefreshSession" (
    "id" TEXT NOT NULL,
    "trainerId" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RefreshSession_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "RefreshSession_tokenHash_key" ON "RefreshSession"("tokenHash");
CREATE INDEX "RefreshSession_trainerId_idx" ON "RefreshSession"("trainerId");

ALTER TABLE "RefreshSession" ADD CONSTRAINT "RefreshSession_trainerId_fkey"
    FOREIGN KEY ("trainerId") REFERENCES "Trainer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

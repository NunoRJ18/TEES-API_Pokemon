CREATE TYPE "TrainerRole" AS ENUM ('TRAINER', 'GYM_LEADER', 'ADMIN');

ALTER TABLE "Trainer"
  ADD COLUMN "email" TEXT,
  ADD COLUMN "passwordHash" TEXT,
  ADD COLUMN "role" "TrainerRole" NOT NULL DEFAULT 'TRAINER';

CREATE UNIQUE INDEX "Trainer_email_key" ON "Trainer"("email");

ALTER TABLE "WorkerProfile"
  ADD COLUMN "profileVisible" BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN "messageAlerts" BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN "applicationAlerts" BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN "payoutMethod" TEXT,
  ADD COLUMN "payoutPhone" TEXT;

ALTER TABLE "PortfolioItem" ADD COLUMN "skills" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
ALTER TABLE "PortfolioItem" ADD COLUMN "challengeId" TEXT;
CREATE UNIQUE INDEX "PortfolioItem_challengeId_key" ON "PortfolioItem"("challengeId");
ALTER TABLE "PortfolioItem" ADD CONSTRAINT "PortfolioItem_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "DailyChallenge"("id") ON DELETE SET NULL ON UPDATE CASCADE;

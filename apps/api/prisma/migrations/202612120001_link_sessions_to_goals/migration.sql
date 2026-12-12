ALTER TABLE "Session" ADD COLUMN "goalId" TEXT;

CREATE INDEX "Session_goalId_idx" ON "Session"("goalId");

ALTER TABLE "Session"
ADD CONSTRAINT "Session_goalId_fkey"
FOREIGN KEY ("goalId") REFERENCES "Goal"("id")
ON DELETE SET NULL ON UPDATE CASCADE;

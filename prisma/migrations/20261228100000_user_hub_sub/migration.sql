-- Unified login: the NAIOSH Hub account linked to this user
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "hubSub" TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS "User_hubSub_key" ON "User"("hubSub");

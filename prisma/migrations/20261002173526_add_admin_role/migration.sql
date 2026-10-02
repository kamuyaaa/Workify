-- AlterEnum
-- This migration may follow an already-applied setup migration on existing local databases.
ALTER TYPE "UserRole" ADD VALUE IF NOT EXISTS 'ADMIN';

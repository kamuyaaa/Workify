-- Add the persisted system-administrator role used by the secure admin setup flow.
ALTER TYPE "UserRole" ADD VALUE IF NOT EXISTS 'ADMIN';

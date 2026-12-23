-- AlterTable
ALTER TABLE "Chat" ADD COLUMN     "createdById" UUID,
ADD COLUMN     "name" TEXT,
ADD COLUMN     "type" TEXT NOT NULL DEFAULT 'DIRECT';

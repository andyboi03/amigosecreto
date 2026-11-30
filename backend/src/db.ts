import { PrismaClient } from '@prisma/client';

if (process.env.VERCEL) {
  require('./write-engine.js');
}

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (!process.env.VERCEL) {
  globalForPrisma.prisma = prisma;
}

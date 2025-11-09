// Use the generated Prisma client from custom output path
import { PrismaClient } from '@/generated/prisma/client';
import { existsSync } from 'fs';
import { join } from 'path';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// Ensure DATABASE_URL is properly set in process.env before PrismaClient instantiation
if (!process.env.DATABASE_URL) {
  // Fallback to default path
  const defaultPath = join(process.cwd(), 'prisma', 'dev.db');
  process.env.DATABASE_URL = `file:${defaultPath.replace(/\\/g, '/')}`;
  console.warn('DATABASE_URL not set, using default:', process.env.DATABASE_URL);
} else {
  // Clean and normalize DATABASE_URL
  let dbUrl = process.env.DATABASE_URL;
  
  // Remove quotes if present
  dbUrl = dbUrl.replace(/^["']|["']$/g, '');
  
  // Convert backslashes to forward slashes for SQLite (SQLite prefers forward slashes)
  if (dbUrl.includes('\\')) {
    dbUrl = dbUrl.replace(/\\/g, '/');
  }
  
  // Ensure file: protocol
  if (!dbUrl.startsWith('file:')) {
    dbUrl = `file:${dbUrl}`;
  }
  
  // Update process.env with normalized URL
  process.env.DATABASE_URL = dbUrl;
}

// Verify database file exists
const dbPath = process.env.DATABASE_URL.replace(/^file:/, '');
if (existsSync(dbPath)) {
  if (process.env.NODE_ENV === 'development') {
    console.log('✓ Database file found at:', dbPath);
  }
} else {
  console.error('✗ Database file NOT found at:', dbPath);
  console.error('Current DATABASE_URL:', process.env.DATABASE_URL);
  console.error('Current working directory:', process.cwd());
}

// Log DATABASE_URL in development for debugging
if (process.env.NODE_ENV === 'development') {
  console.log('Using DATABASE_URL:', process.env.DATABASE_URL);
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

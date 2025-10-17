import { NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma';
import { inspectEnv } from '../../../lib/env';

export async function GET() {
  const env = inspectEnv();
  let dbOk = true;
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch {
    dbOk = false;
  }
  return NextResponse.json({
    ok: dbOk && env.missingRequired.length === 0,
    version: process.env.npm_package_version,
    uptime: process.uptime(),
    dbOk,
    emailMode: env.emailMode,
    missingRequired: env.missingRequired,
    missingOptional: env.missingOptional
  });
}
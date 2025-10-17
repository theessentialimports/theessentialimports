import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '../../../../../../lib/prisma';
import { createPasswordResetToken } from '../../../../../../lib/auth';
import { sendPasswordResetEmail, emailCapabilitySummary } from '../../../../../../lib/mail';
import { logger } from '../../../../../../lib/logger';

const schema = z.object({ email: z.string().email() });

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email } = schema.parse(body);
    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    // Always respond generically to avoid user enumeration
    if (!user) return NextResponse.json({ ok: true });
    const { token, expiresAt } = await createPasswordResetToken(user.id);
    const origin = req.headers.get('origin') || process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL || 'http://localhost:3000';
    const resetLink = `${origin}/password/reset/confirm?token=${encodeURIComponent(token)}`;
    const sent = await sendPasswordResetEmail({ to: email, resetLink, expiresAt });
    logger.info('auth.passwordReset.requested', { userId: user.id, expiresAt, delivered: sent, mode: emailCapabilitySummary() });
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    if (e.name === 'ZodError') {
      return NextResponse.json({ error: e.errors }, { status: 400 });
    }
    logger.error('auth.passwordReset.request.error', { message: e?.message });
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}

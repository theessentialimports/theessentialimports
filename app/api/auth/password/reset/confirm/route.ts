import { NextResponse } from 'next/server';
import { z } from 'zod';
import { consumePasswordResetToken, setUserPassword } from '../../../../../../lib/auth';
import { logger } from '../../../../../../lib/logger';

const schema = z.object({ token: z.string().min(10), newPassword: z.string().min(8) });

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { token, newPassword } = schema.parse(body);
    const userId = await consumePasswordResetToken(token);
    if (!userId) {
      return NextResponse.json({ error: 'Invalid or expired token' }, { status: 400 });
    }
    await setUserPassword(userId, newPassword);
    logger.info('auth.passwordReset.confirmed', { userId });
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    if (e.name === 'ZodError') {
      return NextResponse.json({ error: e.errors }, { status: 400 });
    }
    logger.error('auth.passwordReset.confirm.error', { message: e?.message });
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}

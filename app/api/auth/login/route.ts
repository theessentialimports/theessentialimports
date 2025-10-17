import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '../../../../lib/prisma';
import { verifyPassword, setUserCookie } from '../../../../lib/auth';
import { migrateSessionCartToUser } from '../../../../lib/cart';

const schema = z.object({
  usernameOrEmail: z.string().min(3),
  password: z.string().min(6)
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { usernameOrEmail, password } = schema.parse(body);

    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: usernameOrEmail.toLowerCase() },
          { username: usernameOrEmail }
        ]
      }
    });
    if (!user) return NextResponse.json({ error: 'Invalid credentials' }, { status: 400 });

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) return NextResponse.json({ error: 'Invalid credentials' }, { status: 400 });

  setUserCookie(user.id);
  // Migrate any guest session cart items into the user cart
  await migrateSessionCartToUser(user.id);
    return NextResponse.json({ user: { id: user.id, username: user.username, email: user.email, name: user.name, role: user.role } });
  } catch (e: any) {
    if (e.name === 'ZodError') {
      return NextResponse.json({ error: e.errors }, { status: 400 });
    }
    console.error(e);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}

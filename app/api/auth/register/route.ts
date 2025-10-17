import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '../../../../lib/prisma';
import { hashPassword, setUserCookie } from '../../../../lib/auth';
import { verifyCsrfToken } from '../../../../lib/csrf';

const schema = z.object({
  username: z.string().min(3).max(32),
  email: z.string().email(),
  firstName: z.string().min(1, 'First name required'),
  lastName: z.string().min(1, 'Last name required'),
  birthYear: z.number().int().min(1900).max(new Date().getFullYear()).optional(),
  birthMonth: z.number().int().min(1).max(12).optional(),
  birthDay: z.number().int().min(1).max(31).optional(),
  password: z.string().min(6).max(100),
  confirmPassword: z.string().min(6).max(100)
}).refine(d => d.password === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword']
}).refine(d => {
  if (d.birthYear || d.birthMonth || d.birthDay) {
    return !!(d.birthYear && d.birthMonth && d.birthDay);
  }
  return true;
}, { message: 'Incomplete birth date', path: ['birthDay'] });

export async function POST(req: Request) {
  try {
    const csrfHeader = req.headers.get('x-csrf-token') || undefined;
    // Allow registration without CSRF only if no token set yet; encourage token usage
    if (csrfHeader && !verifyCsrfToken(csrfHeader)) {
      return NextResponse.json({ error: 'Invalid CSRF token' }, { status: 403 });
    }
    const data = await req.json();
    const parsed = schema.parse(data);
    const email = parsed.email.toLowerCase();

    const existing = await prisma.user.findFirst({
      where: { OR: [{ email }, { username: parsed.username }] }
    });
    if (existing) {
      return NextResponse.json({ error: 'User already exists' }, { status: 400 });
    }

    const passwordHash = await hashPassword(parsed.password);
    let birthDate: Date | undefined = undefined;
    if (parsed.birthYear && parsed.birthMonth && parsed.birthDay) {
      birthDate = new Date(parsed.birthYear, parsed.birthMonth - 1, parsed.birthDay);
    }
    const user = await prisma.user.create({
      data: {
        username: parsed.username,
        email,
        firstName: parsed.firstName,
        lastName: parsed.lastName,
        name: `${parsed.firstName} ${parsed.lastName}`.trim(),
        birthDate,
        passwordHash,
        role: 'USER'
      }
    });
    setUserCookie(user.id);
    return NextResponse.json({ user: { id: user.id, username: user.username, email: user.email, name: user.name, firstName: user.firstName, lastName: user.lastName, role: user.role } });
  } catch (e: any) {
    if (e.name === 'ZodError') {
      return NextResponse.json({ error: e.errors }, { status: 400 });
    }
    console.error(e);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma';
import { getCurrentUser } from '../../../lib/auth';

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const body = await req.json();
    let { firstName, lastName, birthDate } = body || {};
    if (firstName !== undefined && firstName !== null && typeof firstName !== 'string') return NextResponse.json({ error: 'Invalid firstName' }, { status: 400 });
    if (lastName !== undefined && lastName !== null && typeof lastName !== 'string') return NextResponse.json({ error: 'Invalid lastName' }, { status: 400 });
    if (birthDate) {
      // basic validation
      const d = new Date(birthDate);
      if (isNaN(d.getTime())) return NextResponse.json({ error: 'Invalid birthDate' }, { status: 400 });
      birthDate = d.toISOString();
    }
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        firstName: firstName === null ? null : firstName,
        lastName: lastName === null ? null : lastName,
        birthDate: birthDate ? new Date(birthDate) : null
      },
      select: { id: true, firstName: true, lastName: true, birthDate: true }
    });
    return NextResponse.json(updated);
  } catch (e: any) {
    return NextResponse.json({ error: 'Failed to update profile', detail: e.message }, { status: 500 });
  }
}

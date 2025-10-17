import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma';
import { getCurrentUser } from '../../../lib/auth';
import { z } from 'zod';
import { verifyCsrfToken } from '../../../lib/csrf';

const addressSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  line1: z.string().min(1),
  line2: z.string().optional().nullable(),
  city: z.string().min(1),
  province: z.string().min(2).max(3),
  postalCode: z.string().min(3)
});

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const csrfHeader = req.headers.get('x-csrf-token') || undefined;
    if (!verifyCsrfToken(csrfHeader)) {
      return NextResponse.json({ error: 'Invalid CSRF token' }, { status: 403 });
    }
    const body = await req.json();
    const parsed = addressSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Validation failed', issues: parsed.error.flatten() }, { status: 400 });
    }
    const { firstName, lastName, line1, line2, city, province, postalCode } = parsed.data;
    const address = await prisma.address.create({
      data: {
        userId: user.id,
        firstName,
        lastName,
        line1,
        line2: line2 || null,
        city,
        state: province.toUpperCase(),
        postalCode: postalCode.toUpperCase().replace(/\s+/g,'').replace(/(.{3})/, '$1 '),
        country: 'CA'
      }
    });
    return NextResponse.json(address, { status: 201 });
  } catch (e: any) {
    return NextResponse.json({ error: 'Failed to create address', detail: e.message }, { status: 500 });
  }
}

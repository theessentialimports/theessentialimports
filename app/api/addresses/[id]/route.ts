import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';
import { getCurrentUser } from '../../../../lib/auth';
import { z } from 'zod';
import { verifyCsrfToken } from '../../../../lib/csrf';

const updateSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  line1: z.string().min(1),
  line2: z.string().optional().nullable(),
  city: z.string().min(1),
  province: z.string().min(2).max(3),
  postalCode: z.string().min(3)
});

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const csrfHeader = req.headers.get('x-csrf-token') || undefined;
  if (!verifyCsrfToken(csrfHeader)) {
    return NextResponse.json({ error: 'Invalid CSRF token' }, { status: 403 });
  }
  try {
    const id = Number(params.id);
    const body = await req.json();
    const parsed = updateSchema.parse(body);
    const existing = await prisma.address.findUnique({ where: { id } });
    if (!existing || existing.userId !== user.id) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    const updated = await prisma.address.update({
      where: { id },
      data: {
        firstName: parsed.firstName,
        lastName: parsed.lastName,
        line1: parsed.line1,
        line2: parsed.line2 || null,
        city: parsed.city,
        state: parsed.province.toUpperCase(),
        postalCode: parsed.postalCode.toUpperCase().replace(/\s+/g,'').replace(/(.{3})/, '$1 ')
      }
    });
    return NextResponse.json(updated);
  } catch (e: any) {
    if (e.name === 'ZodError') {
      return NextResponse.json({ error: 'Validation failed', issues: e.flatten() }, { status: 400 });
    }
    return NextResponse.json({ error: 'Update failed', detail: e.message }, { status: 500 });
  }
}

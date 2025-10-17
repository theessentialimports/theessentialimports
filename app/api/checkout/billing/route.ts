import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUser } from '../../../../lib/auth';

const BillingSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  line1: z.string().min(1),
  line2: z.string().optional().default(''),
  city: z.string().min(1),
  province: z.string().min(1),
  postalCode: z.string().min(2)
});

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    const data = await req.json();
    const parsed = BillingSchema.safeParse(data);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid billing address' }, { status: 400 });
    }
    // Placeholder: In a full implementation this might be stored with a draft order or session.
    // For now just acknowledge receipt (omit persistence).
    return NextResponse.json({ ok: true, received: parsed.data, userId: user?.id || null });
  } catch (e) {
    return NextResponse.json({ error: 'Unable to process billing address' }, { status: 500 });
  }
}
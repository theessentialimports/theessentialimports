import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma';
import { z } from 'zod';
import { verifyCsrfToken } from '../../../lib/csrf';

const enquirySchema = z.object({
  fullName: z.string().min(2, 'Name too short'),
  email: z.string().email('Invalid email'),
  topic: z.string().min(2),
  message: z.string().min(10, 'Message too short')
});

export async function POST(req: NextRequest) {
  try {
    const csrfHeader = req.headers.get('x-csrf-token') || undefined;
    if (!verifyCsrfToken(csrfHeader)) {
      return NextResponse.json({ success: false, error: 'Invalid CSRF token' }, { status: 403 });
    }
    const data = await req.json();
    const parsed = enquirySchema.parse(data);
    const saved = await (prisma as any).customerEnquiry.create({
      data: {
        fullName: parsed.fullName,
        email: parsed.email.toLowerCase(),
        topic: parsed.topic,
        message: parsed.message
      }
    });
    return NextResponse.json({ success: true, id: saved.id });
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return NextResponse.json({ success: false, errors: err.flatten() }, { status: 400 });
    }
    console.error('Enquiry submission failed', err);
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
  }
}

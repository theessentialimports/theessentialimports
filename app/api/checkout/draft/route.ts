import { NextRequest, NextResponse } from 'next/server';
import { createDraftOrder, getDraftOrder } from '../../../../lib/draftOrder';

export async function POST(req: NextRequest) {
  try {
    const draft = await createDraftOrder();
    return NextResponse.json({ success: true, draft });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message || 'Unable to create draft' }, { status: 400 });
  }
}

export async function GET(req: NextRequest) {
  const idParam = req.nextUrl.searchParams.get('id');
  if (!idParam) return NextResponse.json({ success: false, error: 'Missing id' }, { status: 400 });
  const id = Number(idParam);
  if (Number.isNaN(id)) return NextResponse.json({ success: false, error: 'Invalid id' }, { status: 400 });
  const draft = await getDraftOrder(id);
  if (!draft) return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });
  return NextResponse.json({ success: true, draft });
}

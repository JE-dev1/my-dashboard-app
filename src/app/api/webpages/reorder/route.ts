import { NextRequest, NextResponse } from 'next/server';
import { webpageRepo } from '@/lib/db';

// PUT /api/webpages/reorder
// body: { items: [{ id: string, order: number }] }
export async function PUT(request: NextRequest) {
  const body = await request.json();
  const { items } = body;

  if (!Array.isArray(items)) {
    return NextResponse.json({ error: '올바른 형식이 아닙니다.' }, { status: 400 });
  }

  for (const item of items) {
    if (typeof item.id !== 'string' || typeof item.order !== 'number') {
      return NextResponse.json({ error: '올바른 형식이 아닙니다.' }, { status: 400 });
    }
    await webpageRepo.update(item.id, { order: item.order });
  }

  return NextResponse.json({ ok: true });
}

import { NextRequest, NextResponse } from 'next/server';
import { webpageRepo } from '@/lib/db';
import { isValidUrl } from '@/lib/validation';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();

  if (body.url !== undefined && !isValidUrl(body.url)) {
    return NextResponse.json({ error: '유효한 URL을 입력해주세요.' }, { status: 400 });
  }
  if (body.name !== undefined && body.name.trim().length === 0) {
    return NextResponse.json({ error: '이름은 필수입니다.' }, { status: 400 });
  }

  const updated = await webpageRepo.update(id, {
    ...(body.name !== undefined && { name: body.name.trim() }),
    ...(body.url !== undefined && { url: body.url }),
    ...('iconUrl' in body && { iconUrl: body.iconUrl }),
    ...(body.order !== undefined && { order: body.order }),
    ...('category' in body && { category: body.category }),
    ...('memo' in body && { memo: body.memo }),
  });

  if (!updated) {
    return NextResponse.json({ error: '웹페이지를 찾을 수 없습니다.' }, { status: 404 });
  }

  return NextResponse.json(updated);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const deleted = await webpageRepo.delete(id);

  if (!deleted) {
    return NextResponse.json({ error: '웹페이지를 찾을 수 없습니다.' }, { status: 404 });
  }

  return new NextResponse(null, { status: 204 });
}

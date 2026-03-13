import { NextRequest, NextResponse } from 'next/server';
import { webpageRepo } from '@/lib/db';
import { isValidUrl } from '@/lib/validation';

export async function GET() {
  const webpages = await webpageRepo.findAll();
  return NextResponse.json(webpages);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { name, url, iconUrl, category, memo } = body;

  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    return NextResponse.json({ error: '이름은 필수입니다.' }, { status: 400 });
  }
  if (name.trim().length > 100) {
    return NextResponse.json({ error: '이름은 100자 이내여야 합니다.' }, { status: 400 });
  }
  if (!url || !isValidUrl(url)) {
    return NextResponse.json(
      { error: '유효한 URL을 입력해주세요. (http:// 또는 https://)' },
      { status: 400 }
    );
  }

  const webpage = await webpageRepo.create({
    name: name.trim(),
    url,
    iconUrl: iconUrl || undefined,
    category: category || undefined,
    memo: memo || undefined,
  });

  return NextResponse.json(webpage, { status: 201 });
}

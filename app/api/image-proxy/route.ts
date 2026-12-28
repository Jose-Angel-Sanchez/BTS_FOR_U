import { NextResponse } from 'next/server';
import { isImageHost } from '@/lib/imageVariants';

const MAX_BYTES = 12 * 1024 * 1024;

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function GET(request: Request) {
  let target: URL;
  try {
    target = new URL(new URL(request.url).searchParams.get('url') ?? '');
  } catch {
    return fail('Invalid url', 400);
  }
  if (target.protocol !== 'https:' || !isImageHost(target.hostname)) return fail('Host not allowed', 403);

  try {
    const response = await fetch(target, { redirect: 'error', signal: AbortSignal.timeout(15000), headers: { Accept: 'image/*' } });
    const type = response.headers.get('content-type') ?? '';
    if (!response.ok || !type.startsWith('image/') || Number(response.headers.get('content-length') ?? 0) > MAX_BYTES) return fail('Image unavailable', 502);
    return new NextResponse(response.body, {
      headers: {
        'Content-Type': type,
        'Cache-Control': 'public, max-age=86400, s-maxage=86400',
        'Content-Disposition': 'attachment; filename="bts-photo.jpg"',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return fail('Image unavailable', 502);
  }
}

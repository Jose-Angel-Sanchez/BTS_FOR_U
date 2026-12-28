import { after, NextResponse } from 'next/server';
import { getFeedPage, toMember } from '@/lib/feed';

export const maxDuration = 30;

const FRESH = 'public, max-age=300, s-maxage=3600, stale-while-revalidate=604800';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const page = Math.min(400, Math.max(0, Number.parseInt(searchParams.get('page') ?? '0', 10) || 0));
  const member = toMember(searchParams.get('member'));
  const feed = await getFeedPage(page, member);

  if (!feed) return NextResponse.json({ items: [], page, nextPage: page + 1 }, { headers: { 'Cache-Control': 'no-store' } });
  after(() => getFeedPage(feed.nextPage, member));
  return NextResponse.json(feed, { headers: { 'Cache-Control': FRESH } });
}

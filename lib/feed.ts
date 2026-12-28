import { unstable_cache } from 'next/cache';
import { btsMemberProfiles } from '@/lib/btsMembers';
import { scrapeBatch } from '@/lib/btsScraper';
import { probeImage } from '@/lib/imageHeader';
import { pickSize } from '@/lib/imageVariants';
import type { FeedImage, FeedPage } from '@/types/feed';

export const PAGE_SIZE = 24;
const PAGES_PER_BATCH = 8;
const BATCH_SECONDS = 6 * 60 * 60;
const MIN_SIDE = 140;
const TALLEST = 2.8;
const WIDEST = 0.53;

const readBatch = unstable_cache(async (batch: number, member: string) => {
  const images = await scrapeBatch(batch, member || undefined);
  if (!images.length) throw new Error('empty batch');
  return images;
}, ['bts-batch', 'v6'], { revalidate: BATCH_SECONDS });

async function measure(image: FeedImage): Promise<FeedImage | null> {
  const box = image.width && image.height ? { width: image.width, height: image.height } : await probeImage(pickSize(image, 200));
  if (!box || Math.min(box.width, box.height) < MIN_SIDE) return null;
  const stretch = box.height / box.width;
  if (stretch > TALLEST || stretch < WIDEST) return null;
  return { ...image, ...(image.width ? {} : { ratio: Number(stretch.toFixed(4)) }) };
}

const readPage = unstable_cache(async (page: number, member: string): Promise<FeedPage> => {
  const batch = Math.floor(page / PAGES_PER_BATCH);
  const start = (page % PAGES_PER_BATCH) * PAGE_SIZE;
  const images = await readBatch(batch, member);
  const slice = images.slice(start, start + PAGE_SIZE);
  const items = (await Promise.all(slice.map(measure))).filter((image): image is FeedImage => image !== null);
  const more = start + PAGE_SIZE < images.length && page % PAGES_PER_BATCH < PAGES_PER_BATCH - 1;
  if (slice.length && !items.length) throw new Error('unreachable images');
  return { items, page, nextPage: more ? page + 1 : (batch + 1) * PAGES_PER_BATCH };
}, ['bts-page', 'v6'], { revalidate: BATCH_SECONDS });

export const toMember = (value: string | null | undefined): string => {
  const id = (value ?? '').toLowerCase();
  return btsMemberProfiles.some((profile) => profile.id === id) ? id : '';
};

export async function getFeedPage(page: number, member = ''): Promise<FeedPage | null> {
  try {
    return await readPage(page, member);
  } catch {
    return null;
  }
}

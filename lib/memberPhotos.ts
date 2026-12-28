import { fetchFeedPage } from '@/lib/clientFeed';
import { type GamePhoto, loadPhoto } from '@/lib/gamePhotos';
import { ratioOf } from '@/lib/masonry';
import { shuffle } from '@/lib/random';
import type { FeedImage } from '@/types/feed';

export const GROUP = '';

const GROUP_TAGS = 5;

const portraitFirst = (a: FeedImage, b: FeedImage): number => Number(ratioOf(b) > 1) - Number(ratioOf(a) > 1);

export async function loadPhotosOf(member: string, count: number): Promise<GamePhoto[]> {
  const { items } = await fetchFeedPage(0, member);
  const chosen = shuffle(items.filter((image) => (member === GROUP ? image.tags.length >= GROUP_TAGS : image.member === member)));
  if (member !== GROUP) chosen.sort(portraitFirst);
  const photos = await Promise.all(chosen.slice(0, count).map((image) => loadPhoto(image).catch(() => null)));
  return photos.filter((photo): photo is GamePhoto => photo !== null);
}

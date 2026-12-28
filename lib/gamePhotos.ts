import { pickSize } from '@/lib/imageVariants';
import type { FeedImage } from '@/types/feed';

const PHOTO_PIXELS = 736;

export interface GamePhoto {
  url: string;
  title: string;
  ratio: number;
  element: HTMLImageElement;
}

export function loadPhoto(image: FeedImage): Promise<GamePhoto> {
  return new Promise((resolve, reject) => {
    const element = new Image();
    element.referrerPolicy = 'no-referrer';
    element.onload = () => resolve({ url: element.src, title: image.title, ratio: element.naturalHeight / element.naturalWidth, element });
    element.onerror = () => reject(new Error('photo'));
    element.src = pickSize(image, PHOTO_PIXELS);
  });
}

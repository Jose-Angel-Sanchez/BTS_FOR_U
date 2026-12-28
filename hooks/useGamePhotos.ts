'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchFeedPage } from '@/lib/clientFeed';
import { pickSize } from '@/lib/imageVariants';
import { ratioOf } from '@/lib/masonry';
import { shuffle } from '@/lib/random';
import type { FeedImage } from '@/types/feed';

const FIRST_PAGES = 4;
const PHOTO_PIXELS = 736;
const MAX_TRIES = 8;

export interface GamePhoto {
  url: string;
  title: string;
  ratio: number;
  element: HTMLImageElement | null;
}

const PLAIN_ART = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 750"><rect width="600" height="750" fill="#8f3ac4"/><circle cx="480" cy="140" r="190" fill="#ffd23f"/><circle cx="80" cy="640" r="240" fill="#ff6b57"/><circle cx="560" cy="690" r="120" fill="#6ec6ff"/><path d="M300 560C120 430 130 260 230 250c42-4 64 26 70 46 6-20 28-50 70-46 100 10 110 180-70 310z" fill="#fff" stroke="#190f24" stroke-width="16" stroke-linejoin="round"/></svg>`;
export const PLAIN_PHOTO = { url: `data:image/svg+xml,${encodeURIComponent(PLAIN_ART)}`, title: 'Corazón morado', ratio: 1.25 };

export function loadPhoto(image: FeedImage): Promise<GamePhoto> {
  return new Promise((resolve, reject) => {
    const element = new Image();
    element.referrerPolicy = 'no-referrer';
    element.onload = () => resolve({ url: element.src, title: image.title, ratio: element.naturalHeight / element.naturalWidth, element });
    element.onerror = () => reject(new Error('photo'));
    element.src = pickSize(image, PHOTO_PIXELS);
  });
}

function loadPlainPhoto(): Promise<GamePhoto> {
  return new Promise((resolve) => {
    const element = new Image();
    element.onload = () => resolve({ ...PLAIN_PHOTO, element });
    element.onerror = () => resolve({ ...PLAIN_PHOTO, element: null });
    element.src = PLAIN_PHOTO.url;
  });
}

const isUseful = (image: FeedImage): boolean => {
  const shape = ratioOf(image);
  return shape > (window.innerHeight > window.innerWidth ? 1.05 : 0.62) && shape < 1.8;
};

export function useGamePhotos(): { photo: GamePhoto | null; nextPhoto: () => void } {
  const queue = useRef<FeedImage[]>([]);
  const page = useRef(-1);
  const turn = useRef(0);
  const [photo, setPhoto] = useState<GamePhoto | null>(null);

  const findPhoto = useCallback(async (): Promise<GamePhoto> => {
    for (let tries = 0; tries < MAX_TRIES; tries += 1) {
      try {
        if (!queue.current.length) {
          const { items, nextPage } = await fetchFeedPage(page.current < 0 ? Math.floor(Math.random() * FIRST_PAGES) : page.current);
          page.current = nextPage;
          queue.current = shuffle(items.filter(isUseful));
        }
        const image = queue.current.pop();
        if (image) return await loadPhoto(image);
      } catch {
        continue;
      }
    }
    return loadPlainPhoto();
  }, []);

  const search = useCallback(() => {
    turn.current += 1;
    const current = turn.current;
    void findPhoto().then((found) => { if (turn.current === current) setPhoto(found); });
  }, [findPhoto]);

  const nextPhoto = useCallback(() => {
    setPhoto(null);
    search();
  }, [search]);

  useEffect(() => {
    search();
    return () => { turn.current += 1; };
  }, [search]);

  return { photo, nextPhoto };
}

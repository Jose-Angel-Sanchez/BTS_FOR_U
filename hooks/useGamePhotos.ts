'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchFeedPage } from '@/lib/clientFeed';
import { type GamePhoto, loadPhoto } from '@/lib/gamePhotos';
import { ratioOf } from '@/lib/masonry';
import { shuffle } from '@/lib/random';
import type { FeedImage } from '@/types/feed';

const FIRST_PAGES = 4;
const MAX_TRIES = 8;

const isUseful = (image: FeedImage): boolean => {
  const shape = ratioOf(image);
  return shape > (window.innerHeight > window.innerWidth ? 1.05 : 0.62) && shape < 1.8;
};

export function useGamePhotos(): { photo: GamePhoto | null; failed: boolean; nextPhoto: () => void } {
  const queue = useRef<FeedImage[]>([]);
  const page = useRef(-1);
  const turn = useRef(0);
  const [photo, setPhoto] = useState<GamePhoto | null>(null);
  const [failed, setFailed] = useState(false);

  const findPhoto = useCallback(async (): Promise<GamePhoto | null> => {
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
    return null;
  }, []);

  const search = useCallback(() => {
    turn.current += 1;
    const current = turn.current;
    void findPhoto().then((found) => {
      if (turn.current !== current) return;
      setPhoto(found);
      setFailed(!found);
    });
  }, [findPhoto]);

  const nextPhoto = useCallback(() => {
    setPhoto(null);
    setFailed(false);
    search();
  }, [search]);

  useEffect(() => {
    search();
    return () => { turn.current += 1; };
  }, [search]);

  return { photo, failed, nextPhoto };
}

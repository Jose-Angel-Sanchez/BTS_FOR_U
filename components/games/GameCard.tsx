'use client';

import Link from 'next/link';
import type { CSSProperties, PointerEvent } from 'react';
import { gameById, type GameId } from '@/lib/games';
import { pickSize, srcSet } from '@/lib/imageVariants';
import { useScores } from '@/store/scores';
import type { FeedImage } from '@/types/feed';

const TILT_DEGREES = 9;

function tilt(event: PointerEvent<HTMLElement>): void {
  if (event.pointerType !== 'mouse') return;
  const card = event.currentTarget;
  const box = card.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width - 0.5;
  const y = (event.clientY - box.top) / box.height - 0.5;
  card.style.setProperty('--tilt-x', `${-y * TILT_DEGREES}deg`);
  card.style.setProperty('--tilt-y', `${x * TILT_DEGREES}deg`);
  card.style.setProperty('--shine', `${50 - x * 90}%`);
}

function rest(event: PointerEvent<HTMLElement>): void {
  for (const name of ['--tilt-x', '--tilt-y', '--shine']) event.currentTarget.style.removeProperty(name);
}

export default function GameCard({ id, photo }: { id: GameId; photo?: FeedImage }) {
  const best = useScores()[id];
  const game = gameById(id);
  if (!game) return null;

  return (
    <Link href={`/games/${id}`} className="photocard game-card" style={{ '--card': game.color } as CSSProperties} onPointerMove={tilt} onPointerLeave={rest}>
      <span className="game-photo" data-game={id}>
        {photo && <img src={pickSize(photo, 474)} srcSet={srcSet(photo)} sizes="(max-width: 767px) 50vw, (max-width: 1179px) 33vw, 20vw" alt={photo.title} decoding="async" referrerPolicy="no-referrer" />}
      </span>
      <span className="game-card-text">
        <span className="font-display text-[1.45rem] leading-none sm:text-[1.7rem]">{game.name}</span>
        <span className="text-[0.85rem] font-medium leading-snug sm:text-base">{game.hint}</span>
        {best ? <span className="game-card-best">Tu marca: {game.best(best)}</span> : null}
      </span>
    </Link>
  );
}

'use client';

import Link from 'next/link';
import type { CSSProperties, PointerEvent } from 'react';
import GameArt from '@/components/games/GameArt';
import { gameById, type GameId } from '@/lib/games';
import { useScores } from '@/store/scores';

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

export default function GameCard({ id }: { id: GameId }) {
  const best = useScores()[id];
  const game = gameById(id);
  if (!game) return null;

  return (
    <Link href={`/games/${id}`} className="photocard game-card" style={{ '--card': game.color } as CSSProperties} onPointerMove={tilt} onPointerLeave={rest}>
      <GameArt id={id} />
      <span className="game-card-text">
        <span className="font-display text-[1.45rem] leading-none sm:text-3xl">{game.name}</span>
        <span className="text-[0.85rem] font-medium leading-snug sm:text-base">{game.hint}</span>
        {best ? <span className="game-card-best">Tu marca: {game.best(best)}</span> : null}
      </span>
    </Link>
  );
}

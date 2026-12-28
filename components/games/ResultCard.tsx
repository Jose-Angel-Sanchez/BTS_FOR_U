'use client';

import { RotateCcw } from 'lucide-react';
import Link from 'next/link';
import { type CSSProperties, useEffect, useState } from 'react';
import type { GameInfo } from '@/lib/games';
import { useGamePhotos } from '@/hooks/useGamePhotos';
import { bestOf, saveBest } from '@/store/scores';

const HEARTS = Array.from({ length: 14 }, (_, index) => ({
  '--angle': `${(index * 360) / 14}deg`, '--reach': `${8 + (index % 3) * 3}rem`, '--heart': ['var(--butter)', 'var(--coral)', 'var(--mint)', 'var(--sky)', 'var(--lilac)'][index % 5],
} as CSSProperties));

export const HeartBurst = () => (
  <span className="burst" aria-hidden="true">
    {HEARTS.map((style, index) => (
      <svg key={index} viewBox="0 0 24 22" style={style}><path d="M12 21C3 14 1 9.500 2.500 5.500 4.500.500 10.500.800 12 5.500c1.500-4.700 7.500-5 9.500 0C23 9.500 21 14 12 21z" /></svg>
    ))}
  </span>
);

interface ResultCardProps {
  game: GameInfo;
  points: number;
  title: string;
  value: string;
  detail: string;
  onAgain: () => void;
}

export default function ResultCard({ game, points, title, value, detail, onAgain }: ResultCardProps) {
  const [previous] = useState(() => bestOf(game.id));
  const isBest = points > previous;
  const { photo } = useGamePhotos();

  useEffect(() => { saveBest(game.id, points); }, [game.id, points]);

  return (
    <section className="result" aria-live="polite">
      {isBest && <HeartBurst />}
      <div className="photocard result-card">
        {photo && <img src={photo.url} alt={photo.title} referrerPolicy="no-referrer" />}
        <div className="result-label">
          <h2 className="text-xl">{title}</h2>
          <p className="font-display text-5xl leading-none">{value}</p>
          <p className="text-sm font-semibold">{detail}</p>
          {isBest && <p className="rounded-full bg-(--ink) px-3 py-1 text-sm font-semibold text-white">Tu mejor marca</p>}
        </div>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <button type="button" className="btn btn-accent" onClick={onAgain} autoFocus><RotateCcw />Jugar otra vez</button>
        <Link href="/games" className="btn">Otros juegos</Link>
      </div>
    </section>
  );
}

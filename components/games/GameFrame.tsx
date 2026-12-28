import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import type { GameInfo } from '@/lib/games';

export default function GameFrame({ game, status, children }: { game: GameInfo; status?: ReactNode; children: ReactNode }) {
  return (
    <div className="play" style={{ '--game': game.color } as CSSProperties}>
      <header className="play-bar">
        <Link href="/games" className="btn btn-icon" aria-label="Volver a los juegos"><ChevronLeft /></Link>
        <h1 className="min-w-0 truncate text-[clamp(1.05rem,4.8vw,1.35rem)] sm:text-3xl">{game.name}</h1>
        <div className="play-status">{status}</div>
      </header>
      <main className="play-area">{children}</main>
    </div>
  );
}

export const Stat = ({ label, children }: { label: string; children: ReactNode }) => (
  <span className="stat"><span className="sr-only">{label}: </span>{children}</span>
);

export const Lives = ({ count, max }: { count: number; max: number }) => (
  <span className="flex gap-0.5" role="img" aria-label={`Vidas: ${count}`}>
    {Array.from({ length: Math.max(count, max) }, (_, index) => (
      <svg key={index} viewBox="0 0 24 22" className={`h-4 w-4 sm:h-5 sm:w-5 ${index < count ? 'fill-(--coral)' : 'fill-(--surface-strong)'}`} aria-hidden="true">
        <path d="M12 21C3 14 1 9.500 2.500 5.500 4.500.500 10.500.800 12 5.500c1.500-4.700 7.500-5 9.500 0C23 9.500 21 14 12 21z" />
      </svg>
    ))}
  </span>
);

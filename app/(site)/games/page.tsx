import type { Metadata } from 'next';
import GameCard from '@/components/games/GameCard';
import { GAMES } from '@/lib/games';

export const metadata: Metadata = { title: 'Juegos' };

export default function GamesPage() {
  return (
    <div className="shell pb-10">
      <h1 className="pb-5 pt-3 text-[2rem] sm:text-5xl">Juegos para ARMY</h1>
      <div className="game-grid">{GAMES.map(({ id }) => <GameCard key={id} id={id} />)}</div>
    </div>
  );
}

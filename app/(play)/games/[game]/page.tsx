import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import GameHost from '@/components/games/GameHost';
import { gameById, GAMES } from '@/lib/games';

interface GamePageProps {
  params: Promise<{ game: string }>;
}

export const dynamicParams = false;
export const generateStaticParams = () => GAMES.map(({ id }) => ({ game: id }));

export async function generateMetadata({ params }: GamePageProps): Promise<Metadata> {
  const game = gameById((await params).game);
  return { title: game?.name, description: game?.hint };
}

export default async function GamePage({ params }: GamePageProps) {
  const game = gameById((await params).game);
  if (!game) notFound();
  return <GameHost id={game.id} />;
}

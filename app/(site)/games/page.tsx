import type { Metadata } from 'next';
import GameCard from '@/components/games/GameCard';
import { getFeedPage } from '@/lib/feed';
import { GAMES, type GameId } from '@/lib/games';
import { ratioOf } from '@/lib/masonry';
import type { FeedImage } from '@/types/feed';

export const metadata: Metadata = { title: 'Juegos' };
export const revalidate = 3600;
export const maxDuration = 30;

const COVER: Record<GameId, string> = { trivia: 'jimin', integrantes: 'v', linea: 'rm', bloques: 'jungkook', puzzle: 'jin' };

async function coverPhoto(member: string): Promise<FeedImage | undefined> {
  const solo = ((await getFeedPage(0, member))?.items ?? []).filter((image) => image.member === member);
  return solo.find((image) => ratioOf(image) > 1.15) ?? solo[0];
}

export default async function GamesPage() {
  const photos = await Promise.all(GAMES.map(({ id }) => coverPhoto(COVER[id])));

  return (
    <div className="shell pb-10">
      <h1 className="pb-5 pt-3 text-[2rem] sm:text-5xl">Juegos para ARMY</h1>
      <div className="game-grid">{GAMES.map(({ id }, index) => <GameCard key={id} id={id} photo={photos[index]} />)}</div>
    </div>
  );
}

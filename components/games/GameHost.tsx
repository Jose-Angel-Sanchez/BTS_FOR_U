'use client';

import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';
import { gameById, type GameId, type GameInfo } from '@/lib/games';

const Opening = () => <p className="grid min-h-dvh place-items-center text-muted" role="status">Abriendo el juego</p>;

const PLAYERS: Record<GameId, ComponentType<{ game: GameInfo }>> = {
  trivia: dynamic(() => import('@/components/games/TriviaGame'), { ssr: false, loading: Opening }),
  integrantes: dynamic(() => import('@/components/games/GuessGame'), { ssr: false, loading: Opening }),
  linea: dynamic(() => import('@/components/games/TimelineGame'), { ssr: false, loading: Opening }),
  bloques: dynamic(() => import('@/components/games/BreakoutGame'), { ssr: false, loading: Opening }),
  puzzle: dynamic(() => import('@/components/games/PuzzleGame'), { ssr: false, loading: Opening }),
};

export default function GameHost({ id }: { id: GameId }) {
  const Player = PLAYERS[id];
  const game = gameById(id);
  return game ? <Player game={game} /> : null;
}

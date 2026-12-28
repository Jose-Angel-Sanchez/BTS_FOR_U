'use client';

import { useState } from 'react';
import Quiz from '@/components/games/Quiz';
import type { GameInfo } from '@/lib/games';
import { buildTrivia } from '@/lib/trivia';

const SECONDS = 15;

export default function TriviaGame({ game }: { game: GameInfo }) {
  const [round, setRound] = useState(() => ({ id: 0, questions: buildTrivia() }));

  return <Quiz key={round.id} game={game} questions={round.questions} seconds={SECONDS} onAgain={() => setRound({ id: round.id + 1, questions: buildTrivia() })} />;
}

'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import GameFrame from '@/components/games/GameFrame';
import PixelPhoto from '@/components/games/PixelPhoto';
import Quiz from '@/components/games/Quiz';
import { type GamePhoto, loadPhoto } from '@/hooks/useGamePhotos';
import { detectMembers } from '@/lib/btsFilter';
import { fetchFeedPage } from '@/lib/clientFeed';
import type { GameInfo } from '@/lib/games';
import { ratioOf } from '@/lib/masonry';
import { shuffle } from '@/lib/random';
import { BTS_MEMBERS, guessOptions, memberName, type Question } from '@/lib/trivia';

const SECONDS = 14;
const ROUNDS = 8;
const MIN_ROUNDS = 4;
const WAIT_MS = 12000;

interface Round {
  question: Question;
  photo: GamePhoto;
}

async function memberRounds(id: string): Promise<Round[]> {
  const { items } = await fetchFeedPage(0, id);
  const clear = shuffle(items.filter(({ title }) => detectMembers(`bts ${title}`).join() === id))
    .sort((a, b) => Number(ratioOf(b) > 1) - Number(ratioOf(a) > 1))
    .slice(0, 2);
  const photos = await Promise.all(clear.map((image) => loadPhoto(image).catch(() => null)));
  return photos.flatMap((photo) => (photo ? [{
    photo,
    question: { prompt: '¿Quién está en la foto?', answer: memberName(id), options: guessOptions(id).map(memberName) },
  }] : []));
}

async function buildRounds(): Promise<Round[]> {
  const found: Round[][] = [];
  const jobs = BTS_MEMBERS.map(({ id }) => memberRounds(id).then((rounds) => { found.push(rounds); }).catch(() => undefined));
  await Promise.race([Promise.all(jobs), new Promise((resolve) => { setTimeout(resolve, WAIT_MS); })]);
  const firsts = found.flatMap((rounds) => rounds.slice(0, 1));
  const seconds = found.flatMap((rounds) => rounds.slice(1));
  return shuffle([...shuffle(firsts), ...shuffle(seconds)].slice(0, ROUNDS));
}

export default function GuessGame({ game }: { game: GameInfo }) {
  const [turn, setTurn] = useState(0);
  const [ready, setReady] = useState<{ turn: number; rounds: Round[] } | null>(null);
  const rounds = ready?.turn === turn ? ready.rounds : null;

  useEffect(() => {
    let active = true;
    void buildRounds().then((built) => { if (active) setReady({ turn, rounds: built }); });
    return () => { active = false; };
  }, [turn]);

  if (!rounds) return <GameFrame game={game}><p className="m-auto text-muted" role="status">Buscando fotos de los siete</p></GameFrame>;

  if (rounds.length < MIN_ROUNDS) {
    return (
      <GameFrame game={game}>
        <div className="m-auto grid max-w-sm justify-items-center gap-4 text-center">
          <p>No llegaron suficientes fotos para jugar. Inténtalo otra vez o prueba la trivia, que no las necesita.</p>
          <div className="flex gap-2">
            <button type="button" className="btn btn-accent" onClick={() => setTurn(turn + 1)}>Reintentar</button>
            <Link className="btn" href="/games/trivia">Ir a la trivia</Link>
          </div>
        </div>
      </GameFrame>
    );
  }

  return (
    <Quiz
      key={turn}
      game={game}
      questions={rounds.map(({ question }) => question)}
      seconds={SECONDS}
      stage={(index, answered) => <PixelPhoto key={index} photo={rounds[index].photo} seconds={SECONDS} revealed={answered} />}
      onAgain={() => setTurn(turn + 1)}
    />
  );
}

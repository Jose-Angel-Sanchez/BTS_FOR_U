'use client';

import { useEffect, useState } from 'react';
import Quiz from '@/components/games/Quiz';
import type { GamePhoto } from '@/lib/gamePhotos';
import type { GameInfo } from '@/lib/games';
import { GROUP, loadPhotosOf } from '@/lib/memberPhotos';
import { BTS_MEMBERS, buildTrivia } from '@/lib/trivia';

const SECONDS = 15;
const PHOTOS_EACH = 3;

export default function TriviaGame({ game }: { game: GameInfo }) {
  const [round, setRound] = useState(() => ({ id: 0, questions: buildTrivia() }));
  const [photos, setPhotos] = useState<Record<string, GamePhoto[]>>({});

  useEffect(() => {
    let active = true;
    for (const id of [GROUP, ...BTS_MEMBERS.map((member) => member.id)]) {
      loadPhotosOf(id, PHOTOS_EACH)
        .then((found) => { if (active) setPhotos((known) => ({ ...known, [id]: found })); })
        .catch(() => undefined);
    }
    return () => { active = false; };
  }, []);

  const stage = (index: number, answered: boolean) => {
    const { about = GROUP, secret } = round.questions[index];
    const pool = photos[about];
    if (!pool?.length) return null;
    const photo = pool[index % pool.length];
    return <img key={index} src={photo.url} alt={secret && !answered ? 'Foto borrosa, se aclara al responder' : photo.title} className="quiz-photo" data-secret={(secret && !answered) || undefined} referrerPolicy="no-referrer" />;
  };

  return <Quiz key={round.id} game={game} questions={round.questions} seconds={SECONDS} stage={stage} onAgain={() => setRound({ id: round.id + 1, questions: buildTrivia() })} />;
}

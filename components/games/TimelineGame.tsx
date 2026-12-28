'use client';

import { Check, Plus, X } from 'lucide-react';
import { Fragment, useEffect, useRef, useState } from 'react';
import GameFrame, { Lives, Stat } from '@/components/games/GameFrame';
import ResultCard from '@/components/games/ResultCard';
import type { GameInfo } from '@/lib/games';
import { isTimelineOver, placeSong, startTimeline, TIMELINE_LIVES } from '@/lib/timeline';
import { BTS_SONGS } from '@/lib/trivia';

const TOTAL = 10;
const RESULT_DELAY_MS = 1500;

export default function TimelineGame({ game }: { game: GameInfo }) {
  const [state, setState] = useState(() => startTimeline(BTS_SONGS, TOTAL));
  const [result, setResult] = useState(false);
  const latest = useRef<HTMLLIElement>(null);
  const over = isTimelineOver(state);
  const song = state.deck[0];

  useEffect(() => { latest.current?.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, [state.last]);

  useEffect(() => {
    if (!over) return;
    const timer = setTimeout(setResult, RESULT_DELAY_MS, true);
    return () => clearTimeout(timer);
  }, [over]);

  const again = () => {
    setState(startTimeline(BTS_SONGS, TOTAL));
    setResult(false);
  };

  if (result) {
    return (
      <GameFrame game={game}>
        <ResultCard game={game} points={state.score} title={state.lives ? 'Línea completa' : 'Se acabaron las vidas'} value={`${state.score}/${TOTAL}`} detail="canciones en su lugar" onAgain={again} />
      </GameFrame>
    );
  }

  return (
    <GameFrame game={game} status={<><Stat label="Aciertos">{state.score}/{TOTAL}</Stat><Lives count={state.lives} max={TIMELINE_LIVES} /></>}>
      <div className="timeline">
        <div className="timeline-card" key={song?.title}>
          <p className="text-sm font-semibold">{song ? '¿Dónde va esta canción?' : 'Eso es todo'}</p>
          <p className="font-display text-3xl leading-tight sm:text-5xl">{song?.title ?? 'Fin'}</p>
        </div>
        <ol className="timeline-list">
          {state.placed.map(({ title, year }, index) => {
            const isLast = state.last?.title === title;
            return (
              <Fragment key={title}>
                <li><button type="button" className="gap" disabled={over} onClick={() => setState(placeSong(state, index))} aria-label={`Colocar antes de ${title}, ${year}`}><Plus aria-hidden="true" /></button></li>
                <li ref={isLast ? latest : undefined} className="placed" data-result={isLast ? (state.last?.right ? 'right' : 'wrong') : undefined}>
                  <span className="font-display text-xl">{year}</span>
                  <span className="truncate font-semibold">{title}</span>
                  {isLast && (state.last?.right ? <Check aria-label="Correcto" /> : <X aria-label="Iba aquí" />)}
                </li>
              </Fragment>
            );
          })}
          <li><button type="button" className="gap" disabled={over} onClick={() => setState(placeSong(state, state.placed.length))} aria-label="Colocar al final"><Plus aria-hidden="true" /></button></li>
        </ol>
      </div>
    </GameFrame>
  );
}

'use client';

import { Check, X } from 'lucide-react';
import { type CSSProperties, type ReactNode, useCallback, useEffect, useReducer, useRef } from 'react';
import GameFrame, { Stat } from '@/components/games/GameFrame';
import ResultCard from '@/components/games/ResultCard';
import type { GameInfo } from '@/lib/games';
import { quizReducer, startQuiz } from '@/lib/quiz';
import type { Question } from '@/lib/trivia';

const RIGHT_PAUSE_MS = 1100;
const WRONG_PAUSE_MS = 2100;

interface QuizProps {
  game: GameInfo;
  questions: Question[];
  seconds: number;
  stage?: (index: number, answered: boolean) => ReactNode;
  onAgain: () => void;
}

const verdict = (correct: number, total: number): string => {
  const share = correct / total;
  if (share === 1) return 'Perfecto';
  if (share >= 0.7) return 'Todo un ARMY';
  return share >= 0.4 ? 'Vas bien' : 'A repasar';
};

export default function Quiz({ game, questions, seconds, stage, onAgain }: QuizProps) {
  const [state, dispatch] = useReducer(quizReducer, questions.length, startQuiz);
  const started = useRef(0);
  const question = questions[state.index];
  const answered = state.phase === 'answered';
  const art = question && stage?.(state.index, answered);

  const answer = useCallback((picked: string | null) => {
    const left = 1 - (performance.now() - started.current) / (seconds * 1000);
    dispatch({ type: 'answer', picked, answer: questions[state.index].answer, left });
  }, [questions, seconds, state.index]);

  useEffect(() => {
    if (state.phase !== 'asking') return;
    started.current = performance.now();
    const timer = setTimeout(answer, seconds * 1000, null);
    return () => clearTimeout(timer);
  }, [answer, seconds, state.phase]);

  useEffect(() => {
    if (!answered) return;
    const timer = setTimeout(dispatch, state.gained ? RIGHT_PAUSE_MS : WRONG_PAUSE_MS, { type: 'next' });
    return () => clearTimeout(timer);
  }, [answered, state.gained]);

  if (state.phase === 'done') {
    return (
      <GameFrame game={game}>
        <ResultCard game={game} points={state.points} title={verdict(state.correct, state.total)} value={`${state.correct}/${state.total}`} detail={`${state.points} puntos`} onAgain={onAgain} />
      </GameFrame>
    );
  }

  return (
    <GameFrame game={game} status={<><Stat label="Pregunta">{state.index + 1}/{state.total}</Stat><Stat label="Puntos">{state.points}</Stat></>}>
      <div className="quiz">
        <div className="timer" key={state.index} data-stopped={answered || undefined} style={{ '--seconds': `${seconds}s` } as CSSProperties}><span /></div>
        <div className="quiz-prompt">
          {art}
          <h2 key={question.prompt} className={art ? 'text-[1.35rem] sm:text-3xl' : 'text-[clamp(1.8rem,8.4vw,2.4rem)] sm:text-5xl lg:text-6xl'}>{question.prompt}</h2>
          <p className="min-h-6 font-semibold" aria-live="assertive">
            {answered && (state.gained ? `+${state.gained}${state.streak > 1 ? `, racha de ${state.streak}` : ''}` : `${state.picked ? '' : 'Se acabó el tiempo. '}Era ${question.answer}`)}
          </p>
        </div>
        <div className="answers">
          {question.options.map((option, index) => {
            const right = answered && option === question.answer;
            const wrong = answered && option === state.picked && !right;
            return (
              <button key={`${state.index}-${option}`} type="button" className="answer" data-tone={index} data-result={answered ? (right ? 'right' : wrong ? 'wrong' : 'rest') : undefined} disabled={answered} onClick={() => answer(option)}>
                {option}
                {right && <Check aria-hidden="true" />}
                {wrong && <X aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </div>
    </GameFrame>
  );
}

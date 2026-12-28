export type QuizPhase = 'asking' | 'answered' | 'done';

export interface QuizState {
  phase: QuizPhase;
  index: number;
  total: number;
  correct: number;
  streak: number;
  points: number;
  gained: number;
  picked: string | null;
}

export type QuizAction =
  | { type: 'answer'; picked: string | null; answer: string; left: number }
  | { type: 'next' }
  | { type: 'restart'; total: number };

const BASE_POINTS = 100;
const SPEED_POINTS = 50;
const STREAK_POINTS = 10;
const MAX_STREAK_BONUS = 50;

export const startQuiz = (total: number): QuizState => ({
  phase: total ? 'asking' : 'done', index: 0, total, correct: 0, streak: 0, points: 0, gained: 0, picked: null,
});

export function quizReducer(state: QuizState, action: QuizAction): QuizState {
  if (action.type === 'restart') return startQuiz(action.total);

  if (action.type === 'answer') {
    if (state.phase !== 'asking') return state;
    const right = action.picked === action.answer;
    const left = Math.min(1, Math.max(0, action.left));
    const gained = right ? BASE_POINTS + Math.round(SPEED_POINTS * left) + Math.min(MAX_STREAK_BONUS, state.streak * STREAK_POINTS) : 0;
    return {
      ...state,
      phase: 'answered',
      picked: action.picked,
      gained,
      points: state.points + gained,
      correct: state.correct + (right ? 1 : 0),
      streak: right ? state.streak + 1 : 0,
    };
  }

  if (state.phase !== 'answered') return state;
  const index = state.index + 1;
  return { ...state, phase: index < state.total ? 'asking' : 'done', index, picked: null, gained: 0 };
}

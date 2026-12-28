import { type Random, shuffle } from '@/lib/random';
import type { Song } from '@/lib/trivia';

export interface TimelineState {
  placed: Song[];
  deck: Song[];
  lives: number;
  score: number;
  last: { title: string; right: boolean } | null;
}

export const TIMELINE_LIVES = 3;

export function startTimeline(songs: Song[], total: number, random: Random = Math.random): TimelineState {
  const [first, ...deck] = shuffle(songs, random).slice(0, total + 1);
  return { placed: [first], deck, lives: TIMELINE_LIVES, score: 0, last: null };
}

export const isTimelineOver = ({ deck, lives }: TimelineState): boolean => !deck.length || !lives;

export function placeSong(state: TimelineState, gap: number): TimelineState {
  if (isTimelineOver(state)) return state;
  const [song, ...deck] = state.deck;
  const before = state.placed[gap - 1];
  const after = state.placed[gap];
  const right = (!before || before.year <= song.year) && (!after || after.year >= song.year);
  const firstLater = state.placed.findIndex(({ year }) => year > song.year);
  const at = right ? gap : firstLater < 0 ? state.placed.length : firstLater;
  return {
    placed: [...state.placed.slice(0, at), song, ...state.placed.slice(at)],
    deck,
    lives: state.lives - (right ? 0 : 1),
    score: state.score + (right ? 1 : 0),
    last: { title: song.title, right },
  };
}

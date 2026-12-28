import { useSyncExternalStore } from 'react';

const KEY = 'bts.best.v1';
const CHANGE = 'bts-best';

type Scores = Record<string, number>;

const NONE: Scores = {};
let cache: Scores | null = null;

function readScores(): Scores {
  if (cache) return cache;
  try {
    cache = (JSON.parse(localStorage.getItem(KEY) ?? '{}') as Scores) ?? {};
  } catch {
    cache = {};
  }
  return cache;
}

function writeScores(next: Scores): void {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    cache = next;
  } finally {
    window.dispatchEvent(new Event(CHANGE));
  }
}

export const bestOf = (id: string): number => readScores()[id] ?? 0;

export function saveBest(id: string, value: number, lowerWins = false): void {
  const known = readScores()[id];
  const better = known === undefined ? value > 0 : lowerWins ? value < known : value > known;
  if (better) writeScores({ ...readScores(), [id]: value });
}

export const addToCount = (id: string): void => writeScores({ ...readScores(), [id]: (readScores()[id] ?? 0) + 1 });

function subscribe(listener: () => void): () => void {
  window.addEventListener(CHANGE, listener);
  return () => window.removeEventListener(CHANGE, listener);
}

export const useScores = (): Scores => useSyncExternalStore(subscribe, readScores, () => NONE);

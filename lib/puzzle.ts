import { type Random, shuffle } from '@/lib/random';

export interface PuzzleGrid {
  columns: number;
  rows: number;
}

export function puzzleGrid(across: number, ratio: number): PuzzleGrid {
  const columns = ratio >= 1 ? across : Math.max(across, Math.round(across / ratio));
  return { columns, rows: Math.max(2, Math.round(columns * ratio)) };
}

export const isSolved = (tiles: number[]): boolean => tiles.every((tile, index) => tile === index);

export function scramble({ columns, rows }: PuzzleGrid, random: Random = Math.random): number[] {
  const ring = shuffle(Array.from({ length: columns * rows }, (_, index) => index), random);
  const tiles = [...ring];
  ring.forEach((cell, index) => { tiles[cell] = ring[(index + 1) % ring.length]; });
  return tiles;
}

export function swapTiles(tiles: number[], from: number, to: number): number[] {
  if (from === to || tiles[from] === from || tiles[to] === to) return tiles;
  const next = [...tiles];
  [next[from], next[to]] = [next[to], next[from]];
  return next;
}

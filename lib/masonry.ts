import type { FeedImage } from '@/types/feed';

export interface Slot {
  column: number;
  ratios: number;
  gaps: number;
  ratio: number;
}

export interface Board {
  columns: number;
  slots: Slot[];
  tallest: Slot;
}

export interface Range {
  first: number;
  last: number;
}

export const COLUMN_STEPS = [
  { columns: 2, from: 0 },
  { columns: 3, from: 600 },
  { columns: 4, from: 900 },
  { columns: 5, from: 1200 },
  { columns: 6, from: 1500 },
];

const GAP_SHARE = 0.05;
const USUAL_RATIO = 1.25;

const end = ({ ratios, gaps, ratio }: Slot): number => ratios + ratio + gaps * GAP_SHARE;

export const ratioOf = ({ ratio, width, height }: FeedImage): number => ratio ?? (width && height ? height / width : USUAL_RATIO);

export function columnsFor(width: number): number {
  return COLUMN_STEPS.reduce((found, step) => (width >= step.from ? step.columns : found), COLUMN_STEPS[0].columns);
}

export function layoutBoard(ratios: number[], columns: number): Board {
  const bottoms: Slot[] = Array.from({ length: columns }, (_, column) => ({ column, ratios: 0, gaps: 0, ratio: 0 }));
  const slots = ratios.map((ratio) => {
    const shortest = bottoms.reduce((best, slot) => (end(slot) < end(best) ? slot : best));
    const slot = { column: shortest.column, ratios: shortest.ratios + shortest.ratio, gaps: shortest.gaps + (shortest.ratio ? 1 : 0), ratio };
    bottoms[slot.column] = slot;
    return slot;
  });
  return { columns, slots, tallest: bottoms.reduce((best, slot) => (end(slot) > end(best) ? slot : best)) };
}

export const columnWidth = (width: number, columns: number, gap: number): number => (width - gap * (columns - 1)) / columns;

export const slotTop = (slot: Slot, column: number, gap: number): number => slot.ratios * column + slot.gaps * gap;

export function visibleRange(board: Board, column: number, gap: number, from: number, to: number): Range {
  let first = -1;
  let last = -1;
  board.slots.forEach((slot, index) => {
    const top = slotTop(slot, column, gap);
    if (top > to || top + slot.ratio * column < from) return;
    if (first < 0) first = index;
    last = index;
  });
  return first < 0 ? { first: 0, last: -1 } : { first, last };
}

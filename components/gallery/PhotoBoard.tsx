'use client';

import { type CSSProperties, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { pickSize, srcSet } from '@/lib/imageVariants';
import { COLUMN_STEPS, columnWidth, columnsFor, layoutBoard, ratioOf, visibleRange, type Board } from '@/lib/masonry';
import type { FeedImage } from '@/types/feed';

const EAGER_PHOTOS = 6;
const LOAD_AHEAD = 16;
const SIZES = '(max-width: 599px) and (min-resolution: 2.2dppx) 36vw, (max-width: 599px) 50vw, (max-width: 899px) 33vw, (max-width: 1199px) 25vw, 20vw';

interface PhotoBoardProps {
  images: FeedImage[];
  onOpen: (index: number) => void;
  onNearEnd: () => void;
}

interface Window {
  columns: number;
  first: number;
  last: number;
}

function place(boards: Board[], index?: number): CSSProperties {
  const styles: Record<string, number> = {};
  for (const board of boards) {
    const suffix = boards.length > 1 ? board.columns : '';
    const slot = index === undefined ? board.tallest : board.slots[index];
    styles[`--x${suffix}`] = slot.column;
    styles[`--r${suffix}`] = slot.ratios + (index === undefined ? slot.ratio : 0);
    styles[`--g${suffix}`] = slot.gaps;
    if (index !== undefined) styles['--h'] = slot.ratio;
  }
  return styles as CSSProperties;
}

export default function PhotoBoard({ images, onOpen, onNearEnd }: PhotoBoardProps) {
  const frame = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<Window | null>(null);
  const columns = view?.columns;

  const boards = useMemo(() => {
    const ratios = images.map(ratioOf);
    return (columns ? [columns] : COLUMN_STEPS.map((step) => step.columns)).map((count) => layoutBoard(ratios, count));
  }, [images, columns]);

  useLayoutEffect(() => {
    let pending = 0;

    const measure = () => {
      pending = 0;
      const box = frame.current?.getBoundingClientRect();
      if (!box?.width) return;
      const count = columnsFor(box.width);
      const board = boards.find((candidate) => candidate.columns === count) ?? layoutBoard(images.map(ratioOf), count);
      const gap = count > 2 ? 12 : 8;
      const screen = window.innerHeight;
      const range = visibleRange(board, columnWidth(box.width, count, gap), gap, -box.top - screen, -box.top + screen * 2.2);
      setView((known) => (known?.columns === count && known.first === range.first && known.last === range.last ? known : { columns: count, ...range }));
      if (range.last >= images.length - LOAD_AHEAD) onNearEnd();
    };
    const schedule = () => { pending ||= requestAnimationFrame(measure); };

    measure();
    const observer = new ResizeObserver(schedule);
    if (frame.current) observer.observe(frame.current);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(pending);
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [boards, images, onNearEnd]);

  const first = view?.first ?? 0;
  const mounted = images.slice(first, view ? view.last + 1 : undefined);

  return (
    <div ref={frame} className="board">
      <div className="board-stage" style={place(boards)}>
        {mounted.map((image, offset) => {
          const index = first + offset;
          const eager = index < EAGER_PHOTOS;
          return (
            <button key={image.id} type="button" className="photo" data-tint={index % 4} style={place(boards, index)} onClick={() => onOpen(index)}>
              <img
                src={pickSize(image, 474)}
                srcSet={srcSet(image)}
                sizes={SIZES}
                alt={image.title}
                loading={eager || view ? 'eager' : 'lazy'}
                fetchPriority={eager ? 'high' : 'auto'}
                decoding="async"
                referrerPolicy="no-referrer"
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}

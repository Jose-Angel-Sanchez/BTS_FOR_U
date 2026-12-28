import type { CSSProperties } from 'react';

const HEIGHTS = [1.4, 1, 1.25, 1.5, 0.8, 1.3, 1.1, 1.45, 1, 1.35, 0.9, 1.2];

export default function PhotoSkeleton() {
  return (
    <div className="columns-2 gap-2 sm:columns-3 sm:gap-3 lg:columns-4 xl:columns-5" aria-hidden="true">
      {HEIGHTS.map((height, index) => (
        <div key={index} className="mb-2 animate-pulse rounded-[var(--radius)] bg-(--surface-strong) sm:mb-3" style={{ aspectRatio: `1 / ${height}` } as CSSProperties} />
      ))}
    </div>
  );
}

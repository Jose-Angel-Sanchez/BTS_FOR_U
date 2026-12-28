'use client';

import { useEffect, useRef } from 'react';
import type { GamePhoto } from '@/hooks/useGamePhotos';

const FIRST_BLOCKS = 7;
const LAST_BLOCKS = 96;
const REVEAL_SHARE = 0.85;

export default function PixelPhoto({ photo, seconds, revealed }: { photo: GamePhoto; seconds: number; revealed: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const width = 480;
  const height = Math.round(width * photo.ratio);

  useEffect(() => {
    const context = canvas.current?.getContext('2d');
    const { element } = photo;
    if (!context || !element) return;
    const small = document.createElement('canvas');
    const start = performance.now();
    let shown = 0;
    let frame = 0;

    const draw = () => {
      const progress = Math.min(1, (performance.now() - start) / (seconds * 1000 * REVEAL_SHARE));
      const blocks = revealed ? 0 : Math.round(FIRST_BLOCKS * (LAST_BLOCKS / FIRST_BLOCKS) ** progress);
      if (blocks !== shown || revealed) {
        shown = blocks;
        if (blocks) {
          small.width = blocks;
          small.height = Math.max(1, Math.round(blocks * photo.ratio));
          small.getContext('2d')?.drawImage(element, 0, 0, small.width, small.height);
        }
        context.imageSmoothingEnabled = !blocks;
        context.drawImage(blocks ? small : element, 0, 0, width, height);
      }
      if (!revealed && progress < 1) frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [photo, seconds, revealed, height]);

  return <canvas ref={canvas} width={width} height={height} className="quiz-photo" role="img" aria-label={revealed ? photo.title : 'Foto pixelada de un integrante'} />;
}

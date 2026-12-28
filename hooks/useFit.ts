'use client';

import { type RefObject, useLayoutEffect, useRef, useState } from 'react';

export interface Fit {
  width: number;
  height: number;
}

export function useFit(ratioFor: (space: Fit) => number): [RefObject<HTMLDivElement | null>, Fit | null] {
  const frame = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState<Fit | null>(null);

  useLayoutEffect(() => {
    const element = frame.current;
    if (!element) return;
    const measure = () => {
      const space = { width: element.clientWidth, height: element.clientHeight };
      if (!space.width || !space.height) return;
      const ratio = ratioFor(space);
      const width = Math.floor(Math.min(space.width, space.height / ratio));
      const height = Math.floor(width * ratio);
      setFit((known) => (known?.width === width && known.height === height ? known : { width, height }));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ratioFor]);

  return [frame, fit];
}

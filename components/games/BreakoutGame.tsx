'use client';

import { type PointerEvent, useCallback, useEffect, useRef, useState } from 'react';
import { type BreakoutScene, drawBreakout } from '@/components/games/drawBreakout';
import GameFrame, { Lives, Stat } from '@/components/games/GameFrame';
import ResultCard, { HeartBurst } from '@/components/games/ResultCard';
import { type Fit, useFit } from '@/hooks/useFit';
import { useGamePhotos } from '@/hooks/useGamePhotos';
import { advance, type Breakout, type BreakoutPhase, launch, movePaddle, startLevel, WIDTH } from '@/lib/breakout';
import type { GameInfo } from '@/lib/games';

const KEY_SPEED = 110;
const boardRatio = ({ width, height }: Fit): number => Math.min(1.9, Math.max(1.2, height / width));

interface Hud {
  phase: BreakoutPhase | 'paused';
  score: number;
  lives: number;
  level: number;
}

export default function BreakoutGame({ game }: { game: GameInfo }) {
  const [frame, fit] = useFit(boardRatio);
  const { photo, nextPhoto } = useGamePhotos();
  const canvas = useRef<HTMLCanvasElement>(null);
  const world = useRef<Breakout | null>(null);
  const scene = useRef<BreakoutScene | null>(null);
  const paused = useRef(false);
  const [hud, setHud] = useState<Hud>({ phase: 'ready', score: 0, lives: 3, level: 1 });
  const { phase } = hud;

  const publish = useCallback(() => {
    const state = world.current;
    if (!state) return;
    const { score, lives, level } = state;
    const shown = paused.current ? 'paused' : state.phase;
    setHud((known) => (known.phase === shown && known.score === score && known.lives === lives && known.level === level ? known : { phase: shown, score, lives, level }));
  }, []);

  const paint = useCallback(() => {
    if (scene.current && world.current) drawBreakout(scene.current, world.current);
  }, []);

  const begin = useCallback((level: number, previous?: Breakout) => {
    if (!fit) return;
    world.current = startLevel(level, (fit.height / fit.width) * WIDTH, previous);
    if (scene.current) scene.current.bricksAtStart = world.current.bricks.length;
    paused.current = false;
    publish();
  }, [fit, publish]);

  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext('2d');
    if (!element || !context || !fit) return;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    element.width = fit.width * scale;
    element.height = fit.height * scale;
    if (!world.current) world.current = startLevel(1, (fit.height / fit.width) * WIDTH);
    scene.current = { context, fit, scale, photo: photo?.element ?? null, bricksAtStart: scene.current?.bricksAtStart ?? world.current.bricks.length };
    paint();
  }, [fit, photo, paint]);

  useEffect(() => {
    if (phase !== 'playing') {
      paint();
      return;
    }
    let last = performance.now();
    let request = requestAnimationFrame(function loop(now) {
      const state = world.current;
      if (!state) return;
      advance(state, (now - last) / 1000);
      last = now;
      paint();
      publish();
      if (state.phase === 'playing' && !paused.current) request = requestAnimationFrame(loop);
    });
    return () => cancelAnimationFrame(request);
  }, [phase, paint, publish]);

  const act = useCallback(() => {
    const state = world.current;
    if (!state) return;
    if (paused.current) paused.current = false;
    else launch(state);
    publish();
  }, [publish]);

  useEffect(() => {
    const held = new Set<string>();
    let last = 0;
    let request = 0;
    const slide = (now: number) => {
      const state = world.current;
      const way = Number(held.has('ArrowRight')) - Number(held.has('ArrowLeft'));
      if (!state || !way) {
        request = 0;
        return;
      }
      movePaddle(state, state.paddle + way * KEY_SPEED * Math.min(0.05, (now - last) / 1000));
      last = now;
      if (state.phase === 'ready') paint();
      request = requestAnimationFrame(slide);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === ' ' && !(event.target instanceof HTMLButtonElement || event.target instanceof HTMLAnchorElement)) {
        event.preventDefault();
        act();
      }
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      held.add(event.key);
      if (request) return;
      last = performance.now();
      request = requestAnimationFrame(slide);
    };
    const onKeyUp = (event: KeyboardEvent) => { held.delete(event.key); };
    const onHide = () => {
      if (!document.hidden || world.current?.phase !== 'playing') return;
      paused.current = true;
      publish();
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    document.addEventListener('visibilitychange', onHide);
    return () => {
      cancelAnimationFrame(request);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      document.removeEventListener('visibilitychange', onHide);
    };
  }, [act, paint, publish]);

  const follow = (event: PointerEvent<HTMLDivElement>) => {
    const box = canvas.current?.getBoundingClientRect();
    if (!box || !world.current) return;
    movePaddle(world.current, ((event.clientX - box.left) / box.width) * WIDTH);
    if (world.current.phase === 'ready') paint();
  };

  const nextLevel = () => {
    if (!world.current) return;
    begin(world.current.level + 1, world.current);
    nextPhoto();
  };

  const again = () => {
    world.current = null;
    begin(1);
    nextPhoto();
  };

  return (
    <GameFrame game={game} status={<><Stat label="Puntos">{hud.score}</Stat><Lives count={hud.lives} max={3} /></>}>
      {phase === 'over' ? (
        <ResultCard game={game} points={hud.score} title={`Llegaste al nivel ${hud.level}`} value={String(hud.score)} detail="puntos" onAgain={again} />
      ) : (
        <div ref={frame} className="fit-area" onPointerMove={follow} onPointerDown={follow} onPointerUp={() => { if (phase === 'ready' || phase === 'paused') act(); }}>
          <div className="arcade" style={fit ? { width: fit.width, height: fit.height } : undefined}>
            <canvas ref={canvas} aria-label="Tablero de rompe bloques" role="img" />
            {(phase === 'ready' || phase === 'paused') && (
              <p className="arcade-hint">{phase === 'paused' ? 'En pausa. Toca para seguir' : `Nivel ${hud.level}. Desliza para mover y suelta para lanzar`}</p>
            )}
            {phase === 'cleared' && (
              <div className="arcade-clear">
                <HeartBurst />
                <button type="button" className="btn btn-butter" autoFocus onClick={nextLevel}>Ir al nivel {hud.level + 1}</button>
              </div>
            )}
          </div>
        </div>
      )}
    </GameFrame>
  );
}

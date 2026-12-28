'use client';

import { Eye, ImagePlus } from 'lucide-react';
import { type CSSProperties, type PointerEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import GameFrame, { Stat } from '@/components/games/GameFrame';
import { HeartBurst } from '@/components/games/ResultCard';
import { useFit } from '@/hooks/useFit';
import { useGamePhotos } from '@/hooks/useGamePhotos';
import type { GamePhoto } from '@/lib/gamePhotos';
import { formatTime, type GameInfo } from '@/lib/games';
import { isSolved, puzzleGrid, scramble, swapTiles } from '@/lib/puzzle';
import { addToCount, saveBest, useScores } from '@/store/scores';

const LEVELS = [{ across: 3, name: 'Fácil' }, { across: 4, name: 'Normal' }, { across: 5, name: 'Difícil' }];
const TAP_PIXELS = 8;

function PuzzleBoard({ photo, across, peek, onMove, onSolved }: { photo: GamePhoto; across: number; peek: boolean; onMove: () => void; onSolved: () => void }) {
  const grid = useMemo(() => puzzleGrid(across, photo.ratio), [across, photo.ratio]);
  const [frame, fit] = useFit(useCallback(() => photo.ratio, [photo.ratio]));
  const [tiles, setTiles] = useState(() => scramble(grid));
  const [picked, setPicked] = useState<number | null>(null);
  const drag = useRef<{ cell: number; x: number; y: number; element: HTMLElement } | null>(null);
  const solved = isSolved(tiles);

  const swap = (from: number, to: number) => {
    setPicked(null);
    const next = swapTiles(tiles, from, to);
    if (next === tiles) return;
    setTiles(next);
    onMove();
    if (isSolved(next)) onSolved();
  };

  const choose = (cell: number) => {
    if (picked === null) setPicked(cell);
    else swap(picked, cell);
  };

  const drop = (event: PointerEvent, cancelled: boolean) => {
    const held = drag.current;
    drag.current = null;
    if (!held || !fit) return;
    held.element.style.translate = '';
    held.element.style.zIndex = '';
    if (cancelled) return;
    const x = event.clientX - held.x;
    const y = event.clientY - held.y;
    if (Math.hypot(x, y) < TAP_PIXELS) {
      choose(held.cell);
      return;
    }
    const column = (held.cell % grid.columns) + Math.round(x / (fit.width / grid.columns));
    const row = Math.floor(held.cell / grid.columns) + Math.round(y / (fit.height / grid.rows));
    if (column >= 0 && row >= 0 && column < grid.columns && row < grid.rows) swap(held.cell, row * grid.columns + column);
  };

  const cells = tiles.map((tile, cell) => ({ tile, cell })).sort((a, b) => a.tile - b.tile);

  return (
    <div ref={frame} className="fit-area">
      <div className="puzzle" data-solved={solved || undefined} style={{ ...(fit ?? { width: 0, height: 0 }), '--photo': `url("${photo.url}")`, '--columns': grid.columns, '--rows': grid.rows } as CSSProperties}>
        {cells.map(({ tile, cell }) => {
          const fixed = tile === cell;
          return (
            <button
              key={tile}
              type="button"
              className="tile"
              data-fixed={fixed || undefined}
              data-picked={picked === cell || undefined}
              disabled={fixed}
              aria-label={`Pieza ${tile + 1} en el lugar ${cell + 1}`}
              style={{ '--column': cell % grid.columns, '--row': Math.floor(cell / grid.columns), '--from-column': tile % grid.columns, '--from-row': Math.floor(tile / grid.columns) } as CSSProperties}
              onClick={(event) => { if (event.detail === 0) choose(cell); }}
              onPointerDown={(event) => {
                if (!event.isPrimary) return;
                event.currentTarget.setPointerCapture(event.pointerId);
                event.currentTarget.style.zIndex = '3';
                drag.current = { cell, x: event.clientX, y: event.clientY, element: event.currentTarget };
              }}
              onPointerMove={(event) => {
                if (drag.current) drag.current.element.style.translate = `${event.clientX - drag.current.x}px ${event.clientY - drag.current.y}px`;
              }}
              onPointerUp={(event) => drop(event, false)}
              onPointerCancel={(event) => drop(event, true)}
            />
          );
        })}
        {(peek || solved) && <span className="puzzle-peek" role="img" aria-label={photo.title} />}
        {solved && <HeartBurst />}
      </div>
    </div>
  );
}

export default function PuzzleGame({ game }: { game: GameInfo }) {
  const { photo, failed, nextPhoto } = useGamePhotos();
  const scores = useScores();
  const [across, setAcross] = useState(3);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [solved, setSolved] = useState(false);
  const [peek, setPeek] = useState(false);
  const best = scores[`puzzle-${across}`];

  useEffect(() => {
    if (!photo || solved) return;
    const timer = setInterval(() => { if (!document.hidden) setSeconds((value) => value + 1); }, 1000);
    return () => clearInterval(timer);
  }, [photo, solved, across]);

  const reset = () => {
    setMoves(0);
    setSeconds(0);
    setSolved(false);
    setPeek(false);
  };

  const another = () => {
    reset();
    nextPhoto();
  };

  const finish = () => {
    setSolved(true);
    addToCount(game.id);
    saveBest(`puzzle-${across}`, seconds, true);
  };

  return (
    <GameFrame game={game} status={<><Stat label="Tiempo">{formatTime(seconds)}</Stat><Stat label="Movimientos">{moves}</Stat></>}>
      <div className="puzzle-layout">
        {photo ? (
          <PuzzleBoard key={`${photo.url}-${across}`} photo={photo} across={across} peek={peek} onMove={() => setMoves(moves + 1)} onSolved={finish} />
        ) : (
          <div className="fit-area"><p className="max-w-xs text-center text-muted" role="status">{failed ? 'No llegó ninguna foto. Revisa tu conexión y toca «Otra foto»' : 'Preparando una foto'}</p></div>
        )}
        <div className="puzzle-tools">
          <p className="w-full text-center text-sm text-muted" aria-live="polite">
            {solved ? `Listo en ${formatTime(seconds)} con ${moves} movimientos` : best ? `Tu mejor tiempo: ${formatTime(best)}` : 'Arrastra una pieza, o toca dos para cambiarlas'}
          </p>
          <div className="chips" role="group" aria-label="Dificultad">
            {LEVELS.map(({ across: size, name }) => (
              <button key={size} type="button" className="chip" aria-pressed={across === size} onClick={() => { reset(); setAcross(size); }}>{name}</button>
            ))}
          </div>
          <div className="flex gap-1.5">
            <button type="button" className="btn btn-icon" aria-label="Ver la foto completa" title="Ver la foto completa" aria-pressed={peek} disabled={solved || !photo} onClick={() => setPeek(!peek)}><Eye /></button>
            <button type="button" className={`btn ${solved ? 'btn-butter' : ''}`} onClick={another}><ImagePlus />Otra foto</button>
          </div>
        </div>
      </div>
    </GameFrame>
  );
}

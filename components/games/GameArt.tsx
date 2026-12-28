import type { ReactNode } from 'react';
import type { GameId } from '@/lib/games';

const INK = '#190f24';
const line = { stroke: INK, strokeWidth: 5, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;

const ART: Record<GameId, ReactNode> = {
  trivia: (
    <>
      <path d="M34 44h92a16 16 0 0 1 16 16v52a16 16 0 0 1-16 16H84l-26 24v-24H34a16 16 0 0 1-16-16V60a16 16 0 0 1 16-16z" fill="#fff" {...line} />
      <path d="M64 74c2-22 38-20 36 2-1 12-19 12-19 26M81 114v.100" fill="none" {...line} strokeWidth={11} />
      <path d="M116 26l6 12 13 2-9 9 2 13-12-6-12 6 2-13-9-9 13-2z" fill="#ff6b57" {...line} />
    </>
  ),
  integrantes: (
    <>
      <rect x="28" y="28" width="104" height="124" rx="12" fill="#fff" {...line} />
      {[0, 1, 2, 3, 4].flatMap((row) => [0, 1, 2, 3].map((column) => (
        <rect key={`${row}${column}`} x={38 + column * 21} y={38 + row * 21} width="21" height="21" fill={['#c9a2ff', '#8f3ac4', '#ffd23f', '#6ec6ff', '#5b2380'][(row * 3 + column * 2 + (row > 1 ? column : 0)) % 5]} />
      )))}
      <rect x="38" y="38" width="84" height="105" fill="none" {...line} strokeWidth={4} />
      <circle cx="112" cy="126" r="25" fill="#fff" {...line} />
      <path d="M130 144l16 16" {...line} strokeWidth={9} />
      <path d="M104 121c1-9 16-8 15 1-.500 5-7 5-7 10M112 139v.100" fill="none" {...line} />
    </>
  ),
  linea: (
    <>
      <path d="M44 24v136" {...line} strokeWidth={8} />
      {[['2013', '#ffd23f', 24], ['2017', '#ff6b57', 72], ['2026', '#c9a2ff', 120]].map(([year, fill, y]) => (
        <g key={year}>
          <circle cx="44" cy={Number(y) + 18} r="9" fill="#fff" {...line} />
          <rect x="66" y={y} width="78" height="36" rx="9" fill={String(fill)} {...line} />
          <text x="105" y={Number(y) + 26} textAnchor="middle" fontFamily="var(--font-display)" fontSize="24" fill={INK}>{year}</text>
        </g>
      ))}
    </>
  ),
  bloques: (
    <>
      {['#ff6b57', '#ffd23f', '#45d6a3', '#c9a2ff', '#fff', '#ff6b57', '#ffd23f', '#8f3ac4'].map((fill, index) => (
        index === 5 ? null : <rect key={index} x={18 + (index % 3) * 43} y={28 + Math.floor(index / 3) * 25} width="39" height="21" rx="5" fill={fill} {...line} />
      ))}
      <path d="M92 128L78 98" fill="none" {...line} strokeDasharray="1 11" />
      <circle cx="96" cy="134" r="10" fill="#fff" {...line} />
      <rect x="58" y="150" width="66" height="14" rx="7" fill="#ffd23f" {...line} />
    </>
  ),
  puzzle: (
    <>
      <path d="M24 40h48c-8 18 24 18 16 0h48v44c-18-8-18 24 0 16v44H88c8-18-24-18-16 0H24v-44c18 8 18-24 0-16z" fill="#fff" {...line} />
      <path d="M80 126C52 106 54 78 70 76c7 0 9 5 10 9 1-4 3-9 10-9 16 2 18 30-10 50z" fill="#8f3ac4" {...line} />
    </>
  ),
};

export default function GameArt({ id }: { id: GameId }) {
  return <svg viewBox="0 0 160 176" className="game-art" aria-hidden="true">{ART[id]}</svg>;
}

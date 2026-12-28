import type { CSSProperties } from 'react';
import { seeded } from '@/lib/random';

const GLYPHS = ['방탄소년단', 'BTS', '아미', 'ARMY', '보라해', '방탄', '2013'];
const COLUMNS = 14;

const random = seeded(613);
const columns = Array.from({ length: COLUMNS }, (_, index) => ({
  text: Array.from({ length: 5 }, () => GLYPHS[Math.floor(random() * GLYPHS.length)]).join(''),
  style: {
    '--at': ((index + 0.2 + random() * 0.6) * 100) / COLUMNS,
    '--size': Math.round(14 + random() * 12),
    '--time': Math.round(18 + random() * 20),
    '--delay': Math.round(random() * 38),
  } as CSSProperties,
}));

export default function Backdrop() {
  return (
    <div className="backdrop" aria-hidden="true">
      {columns.map(({ text, style }, index) => (
        <span key={index} className={`rain ${index % 2 ? 'hidden md:block' : ''}`} style={style}>{text}</span>
      ))}
    </div>
  );
}

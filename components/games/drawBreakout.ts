import { BALL_RADIUS, type Breakout, PADDLE_HEIGHT, POWER_RADIUS, type PowerKind, WIDTH, paddleTop } from '@/lib/breakout';
import type { Fit } from '@/hooks/useFit';

const INK = '#190f24';
const TONES = ['#ff6b57', '#ffd23f', '#45d6a3', '#6ec6ff', '#c9a2ff'];
const POWER_TONES: Record<PowerKind, string> = { wide: '#ffd23f', multi: '#6ec6ff', slow: '#c9a2ff', life: '#ff6b57' };
const POWER_ICONS: Record<PowerKind, string> = {
  wide: 'M-6 0H6M-6 0l3-3M-6 0l3 3M6 0L3-3M6 0L3 3',
  multi: 'M0-4v.01M-4 3v.01M4 3v.01',
  slow: 'M0-5V0l3.500 2M6 0A6 6 0 1 1-6 0 6 6 0 1 1 6 0',
  life: 'M0 5C-6 1-6.500-2-5-4c2-2 4.500-.500 5 1.500C.500-4.500 3-6 5-4c1.500 2 1 5-5 9z',
};
const MAX_SHADE = 0.8;

export interface BreakoutScene {
  context: CanvasRenderingContext2D;
  fit: Fit;
  scale: number;
  photo: HTMLImageElement | null;
  bricksAtStart: number;
}

function drawPhoto({ context, fit, photo }: BreakoutScene): void {
  context.fillStyle = '#5b2380';
  context.fillRect(0, 0, fit.width, fit.height);
  if (!photo) return;
  const zoom = Math.max(fit.width / photo.naturalWidth, fit.height / photo.naturalHeight);
  const width = photo.naturalWidth * zoom;
  const height = photo.naturalHeight * zoom;
  context.drawImage(photo, (fit.width - width) / 2, (fit.height - height) * 0.35, width, height);
}

export function drawBreakout(scene: BreakoutScene, state: Breakout): void {
  const { context, fit, scale } = scene;
  const unit = fit.width / WIDTH;
  context.setTransform(scale, 0, 0, scale, 0, 0);
  drawPhoto(scene);

  if (state.phase !== 'cleared') {
    context.fillStyle = `rgba(18, 9, 30, ${MAX_SHADE * (0.45 + 0.55 * (state.bricks.length / scene.bricksAtStart))})`;
    context.fillRect(0, 0, fit.width, fit.height);
  }

  context.setTransform(scale * unit, 0, 0, scale * unit, 0, 0);
  for (const { x, y, width, height, hits, tone } of state.bricks) {
    context.fillStyle = INK;
    context.beginPath();
    context.roundRect(x + 0.25, y + 0.25, width - 0.5, height - 0.5, 1.2);
    context.fill();
    context.fillStyle = TONES[tone];
    context.beginPath();
    context.roundRect(x + 0.25, y + 0.25, width - 0.5, height - 1.2, 1.2);
    context.fill();
    if (hits > 1) {
      context.strokeStyle = INK;
      context.lineWidth = 0.7;
      context.beginPath();
      context.roundRect(x + 1.5, y + 1.4, width - 3, height - 3.5, 0.7);
      context.stroke();
    }
  }
  if (state.phase === 'cleared') return;

  context.lineCap = 'round';
  context.lineJoin = 'round';
  for (const { x, y, kind } of state.powers) {
    context.fillStyle = POWER_TONES[kind];
    context.strokeStyle = INK;
    context.lineWidth = 0.7;
    context.beginPath();
    context.arc(x, y, POWER_RADIUS, 0, Math.PI * 2);
    context.fill();
    context.stroke();
    context.save();
    context.translate(x, y);
    context.scale(0.3, 0.3);
    context.lineWidth = kind === 'multi' ? 4 : 2;
    context.stroke(new Path2D(POWER_ICONS[kind]));
    context.restore();
  }

  const top = paddleTop(state.height);
  context.strokeStyle = INK;
  context.lineWidth = 0.8;
  context.fillStyle = '#ffd23f';
  context.beginPath();
  context.roundRect(state.paddle - state.paddleWidth / 2, top, state.paddleWidth, PADDLE_HEIGHT, PADDLE_HEIGHT / 2);
  context.fill();
  context.stroke();

  context.fillStyle = '#fff';
  for (const { x, y } of state.balls) {
    context.beginPath();
    context.arc(x, y, BALL_RADIUS, 0, Math.PI * 2);
    context.fill();
    context.stroke();
  }
}

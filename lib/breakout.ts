import type { Random } from '@/lib/random';

export type PowerKind = 'wide' | 'multi' | 'slow' | 'life';
export type BreakoutPhase = 'ready' | 'playing' | 'cleared' | 'over';

export interface Brick {
  x: number;
  y: number;
  width: number;
  height: number;
  hits: number;
  tone: number;
}

export interface Ball {
  x: number;
  y: number;
  dx: number;
  dy: number;
}

export interface Power {
  x: number;
  y: number;
  kind: PowerKind;
}

export interface Breakout {
  phase: BreakoutPhase;
  level: number;
  lives: number;
  score: number;
  combo: number;
  rally: number;
  height: number;
  paddle: number;
  paddleWidth: number;
  wideFor: number;
  slowFor: number;
  bricks: Brick[];
  balls: Ball[];
  powers: Power[];
}

export const WIDTH = 100;
export const BALL_RADIUS = 1.7;
export const PADDLE_HEIGHT = 2.6;
export const POWER_RADIUS = 3.2;
export const BRICK_TONES = 5;

const LIVES = 3;
const MAX_LIVES = 5;
const MAX_BALLS = 4;
const PADDLE = 21;
const WIDE_PADDLE = 32;
const WIDE_SECONDS = 12;
const SLOW_SECONDS = 8;
const SLOW_FACTOR = 0.62;
const POWER_SPEED = 26;
const POWER_CHANCE = 0.2;
const RALLY_BOOST = 0.03;
const MAX_RALLY_BOOST = 0.45;
const HELPED_BRICKS = 6;
const HELP = 0.65;
const SURE_AIM = 0.45;
const LONG_RALLY = 20;
const MAX_ANGLE = Math.PI / 3;
const STEP = 1 / 240;
const TOP = 9;
const COLUMNS = 10;
const KINDS: PowerKind[] = ['wide', 'multi', 'slow', 'wide', 'multi', 'life'];

const PATTERNS = [
  ['1111111111', '1111111111', '1111111111', '1111111111'],
  ['0110000110', '1111001111', '1111111111', '1111111111', '0111111110', '0011111100', '0001111000', '0000110000'],
  ['1010101010', '1111111111', '0101010101', '1111111111', '1010101010', '1111111111', '0101010101'],
  ['1111111111', '2222222222', '1100110011', '1100110011', '1111111111'],
  ['0000220000', '0001111000', '0011111100', '0111111110', '1111111111', '2222222222', '1111111111'],
  ['2000000002', '1211111121', '1121111211', '1111221111', '1121111211', '1211111121', '2000000002'],
];

export const paddleTop = (height: number): number => height - 11;
const REFERENCE_HEIGHT = 140;

export const levelSpeed = (level: number, height: number): number => Math.min(108, 74 + level * 5) * Math.sqrt(height / REFERENCE_HEIGHT);

function buildBricks(level: number, height: number): Brick[] {
  const rows = PATTERNS[(level - 1) % PATTERNS.length];
  const width = WIDTH / COLUMNS;
  const brickHeight = Math.min(6.4, (height * 0.46) / rows.length);
  return rows.flatMap((row, y) => [...row].flatMap((cell, x) => (cell === '0' ? [] : [{
    x: x * width, y: TOP + y * brickHeight, width, height: brickHeight, hits: Number(cell), tone: (x + y) % BRICK_TONES,
  }])));
}

const restingBall = (paddle: number, height: number): Ball => ({ x: paddle, y: paddleTop(height) - BALL_RADIUS - 0.2, dx: 0, dy: 0 });

export function startLevel(level: number, height: number, previous?: Breakout): Breakout {
  const paddle = WIDTH / 2;
  return {
    phase: 'ready',
    level,
    lives: previous?.lives ?? LIVES,
    score: previous?.score ?? 0,
    combo: 0,
    rally: 0,
    height,
    paddle,
    paddleWidth: PADDLE,
    wideFor: 0,
    slowFor: 0,
    bricks: buildBricks(level, height),
    balls: [restingBall(paddle, height)],
    powers: [],
  };
}

export function movePaddle(state: Breakout, x: number): void {
  const half = state.paddleWidth / 2;
  state.paddle = Math.min(WIDTH - half, Math.max(half, x));
  if (state.phase === 'ready') state.balls[0].x = state.paddle;
}

export function launch(state: Breakout, random: Random = Math.random): void {
  if (state.phase !== 'ready') return;
  const angle = (random() - 0.5) * 0.7;
  const speed = levelSpeed(state.level, state.height);
  state.balls = [{ ...state.balls[0], dx: Math.sin(angle) * speed, dy: -Math.cos(angle) * speed }];
  state.phase = 'playing';
}

function takePower(state: Breakout, kind: PowerKind): void {
  if (kind === 'wide') {
    state.wideFor = WIDE_SECONDS;
    state.paddleWidth = WIDE_PADDLE;
    movePaddle(state, state.paddle);
  } else if (kind === 'slow') {
    state.slowFor = SLOW_SECONDS;
  } else if (kind === 'life') {
    state.lives = Math.min(MAX_LIVES, state.lives + 1);
  } else {
    const extra = state.balls.flatMap(({ x, y, dx, dy }) => [0.45, -0.45].map((turn) => ({
      x, y, dx: dx * Math.cos(turn) - dy * Math.sin(turn), dy: dx * Math.sin(turn) + dy * Math.cos(turn),
    })));
    state.balls = [...state.balls, ...extra].slice(0, MAX_BALLS);
  }
}

function hitBrick(state: Breakout, ball: Ball, random: Random): void {
  for (const brick of state.bricks) {
    const nearX = Math.max(brick.x, Math.min(ball.x, brick.x + brick.width));
    const nearY = Math.max(brick.y, Math.min(ball.y, brick.y + brick.height));
    const gapX = ball.x - nearX;
    const gapY = ball.y - nearY;
    if (gapX * gapX + gapY * gapY > BALL_RADIUS * BALL_RADIUS) continue;

    if (Math.abs(gapX) > Math.abs(gapY)) ball.dx = Math.abs(ball.dx) * Math.sign(gapX);
    else ball.dy = Math.abs(ball.dy) * (Math.sign(gapY) || -Math.sign(ball.dy) || 1);

    brick.hits -= 1;
    state.combo += 1;
    state.score += 10 + Math.min(40, state.combo * 2);
    if (brick.hits > 0) return;
    state.bricks = state.bricks.filter((other) => other !== brick);
    if (random() < POWER_CHANCE) state.powers.push({ x: brick.x + brick.width / 2, y: brick.y + brick.height / 2, kind: KINDS[Math.floor(random() * KINDS.length)] });
    return;
  }
}

function helpedAngle(state: Breakout, ball: Ball, angle: number): number {
  if (!state.bricks.length || state.bricks.length > HELPED_BRICKS) return angle;
  const aims = state.bricks.map(({ x, y, width, height }) => Math.atan2(x + width / 2 - ball.x, ball.y - y - height / 2));
  const nearest = aims.reduce((best, aim) => (Math.abs(aim - angle) < Math.abs(best - angle) ? aim : best));
  const share = Math.abs(nearest - angle) < SURE_AIM || state.rally > LONG_RALLY ? 1 : HELP;
  return Math.max(-MAX_ANGLE, Math.min(MAX_ANGLE, angle + (nearest - angle) * share));
}

function bouncePaddle(state: Breakout, ball: Ball): void {
  const top = paddleTop(state.height);
  const half = state.paddleWidth / 2;
  if (ball.dy <= 0 || ball.y + BALL_RADIUS < top || ball.y > top + PADDLE_HEIGHT || Math.abs(ball.x - state.paddle) > half + BALL_RADIUS) return;
  const angle = helpedAngle(state, ball, Math.max(-1, Math.min(1, (ball.x - state.paddle) / half)) * MAX_ANGLE);
  const speed = levelSpeed(state.level, state.height) * (1 + Math.min(MAX_RALLY_BOOST, state.rally * RALLY_BOOST));
  state.rally += 1;
  ball.dx = Math.sin(angle) * speed;
  ball.dy = -Math.cos(angle) * speed;
  ball.y = top - BALL_RADIUS;
  state.combo = 0;
}

function tick(state: Breakout, random: Random): void {
  const pace = STEP * (state.slowFor > 0 ? SLOW_FACTOR : 1);
  state.slowFor = Math.max(0, state.slowFor - STEP);
  if (state.wideFor > 0) {
    state.wideFor = Math.max(0, state.wideFor - STEP);
    if (!state.wideFor) state.paddleWidth = PADDLE;
  }

  for (const ball of state.balls) {
    ball.x += ball.dx * pace;
    ball.y += ball.dy * pace;
    if (ball.x < BALL_RADIUS) ball.dx = Math.abs(ball.dx);
    if (ball.x > WIDTH - BALL_RADIUS) ball.dx = -Math.abs(ball.dx);
    if (ball.y < BALL_RADIUS) ball.dy = Math.abs(ball.dy);
    hitBrick(state, ball, random);
    bouncePaddle(state, ball);
  }
  state.balls = state.balls.filter((ball) => ball.y < state.height + BALL_RADIUS);

  const top = paddleTop(state.height);
  state.powers = state.powers.filter((power) => {
    power.y += POWER_SPEED * STEP;
    const caught = power.y + POWER_RADIUS >= top && power.y - POWER_RADIUS <= top + PADDLE_HEIGHT && Math.abs(power.x - state.paddle) <= state.paddleWidth / 2 + POWER_RADIUS;
    if (caught) takePower(state, power.kind);
    return !caught && power.y < state.height + POWER_RADIUS;
  });

  if (!state.bricks.length) {
    state.phase = 'cleared';
    state.score += 100 * state.level;
  } else if (!state.balls.length) {
    state.lives -= 1;
    state.combo = 0;
    state.rally = 0;
    state.powers = [];
    state.wideFor = 0;
    state.slowFor = 0;
    state.paddleWidth = PADDLE;
    state.phase = state.lives > 0 ? 'ready' : 'over';
    state.balls = state.lives > 0 ? [restingBall(state.paddle, state.height)] : [];
  }
}

export function advance(state: Breakout, seconds: number, random: Random = Math.random): void {
  for (let left = Math.min(seconds, 0.05); left > 0 && state.phase === 'playing'; left -= STEP) tick(state, random);
}

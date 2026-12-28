import assert from 'node:assert/strict';
import { test } from 'node:test';
import { advance, type Breakout, launch, movePaddle, startLevel, WIDTH } from '@/lib/breakout';
import { isSolved, puzzleGrid, scramble, swapTiles } from '@/lib/puzzle';
import { quizReducer, startQuiz } from '@/lib/quiz';
import { seeded } from '@/lib/random';
import { isTimelineOver, placeSong, startTimeline } from '@/lib/timeline';
import { BTS_MEMBERS, BTS_SONGS, buildTrivia, guessOptions } from '@/lib/trivia';

const HEIGHT = 185;

function play(level: number, seed: number, lookAhead = true): { state: Breakout; seconds: number } {
  const random = seeded(seed);
  const state = startLevel(level, HEIGHT);
  let seconds = 0;
  for (; seconds < 400 && (state.phase === 'ready' || state.phase === 'playing'); seconds += 1 / 60) {
    if (state.phase === 'ready') launch(state, random);
    const target = [...state.balls].sort((a, b) => b.y - a.y).find(({ dy }) => dy > 0) ?? state.balls[0];
    if (target && lookAhead) movePaddle(state, target.x + (random() - 0.5) * state.paddleWidth * 0.8);
    advance(state, 1 / 60, random);
    for (const ball of state.balls) assert.ok(ball.x > -2 && ball.x < WIDTH + 2 && ball.y > -2);
  }
  return { state, seconds };
}

test('every trivia question has one valid answer', () => {
  for (let seed = 1; seed <= 200; seed += 1) {
    const questions = buildTrivia(10, seeded(seed));
    assert.equal(questions.length, 10);
    assert.equal(new Set(questions.map(({ prompt }) => prompt)).size, 10);
    for (const { prompt, options, answer } of questions) {
      assert.equal(options.length, 4, prompt);
      assert.equal(new Set(options).size, 4, prompt);
      assert.equal(options.filter((option) => option === answer).length, 1, prompt);
      assert.match(prompt, /^¿.+\?$/);
      const year = prompt.match(/nació en (\d{4})/)?.[1];
      if (year) assert.equal(options.filter((name) => BTS_MEMBERS.find(({ stageName }) => stageName === name)?.birthYear === Number(year)).length, 1);
    }
  }
});

test('the member in the photo is always an option', () => {
  for (const { id } of BTS_MEMBERS) {
    const options = guessOptions(id, seeded(id.length));
    assert.equal(new Set(options).size, 4);
    assert.ok(options.includes(id));
  }
});

test('quiz rewards speed and streaks and ignores double taps', () => {
  let state = quizReducer(startQuiz(2), { type: 'answer', picked: 'a', answer: 'a', left: 1 });
  assert.equal(state.points, 150);
  assert.equal(quizReducer(state, { type: 'answer', picked: 'a', answer: 'a', left: 1 }), state);
  state = quizReducer(state, { type: 'next' });
  assert.equal(state.phase, 'asking');
  assert.equal(quizReducer(state, { type: 'next' }), state);
  state = quizReducer(state, { type: 'answer', picked: 'a', answer: 'a', left: 0 });
  assert.equal(state.points, 260);
  state = quizReducer(state, { type: 'next' });
  assert.equal(state.phase, 'done');
  assert.equal(quizReducer(startQuiz(3), { type: 'answer', picked: null, answer: 'a', left: 0 }).streak, 0);
});

test('the timeline stays in order after hits and misses', () => {
  for (let seed = 1; seed <= 60; seed += 1) {
    const random = seeded(seed);
    let state = startTimeline(BTS_SONGS, 10, random);
    while (!isTimelineOver(state)) {
      state = placeSong(state, Math.floor(random() * (state.placed.length + 1)));
      const years = state.placed.map(({ year }) => year);
      assert.deepEqual(years, [...years].sort());
    }
    assert.ok(state.score <= 10 && state.lives >= 0);
    assert.equal(placeSong(state, 0), state);
  }
});

test('songs of the same year fit on either side', () => {
  const state = { placed: [{ title: 'ON', year: 2020 }], deck: [{ title: 'Dynamite', year: 2020 }], lives: 3, score: 0, last: null };
  assert.ok(placeSong(state, 0).last?.right && placeSong(state, 1).last?.right);
});

test('puzzle pieces are close to square for any photo', () => {
  for (const ratio of [0.62, 0.75, 1, 1.25, 1.5, 1.8]) {
    for (const across of [3, 4, 5]) {
      const { columns, rows } = puzzleGrid(across, ratio);
      const shape = (ratio / rows) * columns;
      assert.ok(shape > 0.74 && shape < 1.36, `${ratio} ${across} ${shape}`);
    }
  }
});

test('a puzzle starts with no piece in place and can be solved', () => {
  for (let seed = 1; seed <= 50; seed += 1) {
    const grid = puzzleGrid(4, 1.3);
    let tiles = scramble(grid, seeded(seed));
    assert.ok(tiles.every((tile, index) => tile !== index));
    let moves = 0;
    while (!isSolved(tiles)) {
      const wrong = tiles.findIndex((tile, index) => tile !== index);
      const next = swapTiles(tiles, wrong, tiles.indexOf(wrong));
      assert.notEqual(next, tiles);
      tiles = next;
      moves += 1;
    }
    assert.ok(moves < tiles.length);
  }
});

test('pieces in place cannot be moved', () => {
  const tiles = [0, 2, 1, 3];
  assert.equal(swapTiles(tiles, 0, 1), tiles);
  assert.deepEqual(swapTiles(tiles, 1, 2), [0, 1, 2, 3]);
});

test('all breakout levels can be cleared', () => {
  for (let level = 1; level <= 6; level += 1) {
    const cleared = [1, 2, 3, 4, 5, 6, 7, 8].filter((seed) => play(level, seed).state.phase === 'cleared').length;
    assert.ok(cleared >= 7, `nivel ${level}: ${cleared}/8`);
  }
});

test('a second ball can bounce in the same instant the last brick breaks', () => {
  const state = startLevel(1, HEIGHT);
  launch(state, seeded(1));
  const brick = { ...state.bricks[0], hits: 1 };
  const speed = 80;
  state.bricks = [brick];
  state.balls = [
    { x: brick.x + brick.width / 2, y: brick.y + brick.height + 1.8, dx: 0, dy: -speed },
    { x: state.paddle, y: HEIGHT - 11 - 1.8, dx: 0, dy: speed },
  ];
  advance(state, 0.02, seeded(1));
  assert.equal(state.phase, 'cleared');
});

test('breakout ends after losing every life', () => {
  const { state } = play(1, 4, false);
  assert.equal(state.phase, 'over');
  assert.equal(state.lives, 0);
});

test('score and lives carry over to the next level', () => {
  const { state } = play(1, 2);
  const next = startLevel(2, HEIGHT, state);
  assert.equal(next.score, state.score);
  assert.equal(next.lives, state.lives);
  assert.equal(next.phase, 'ready');
});

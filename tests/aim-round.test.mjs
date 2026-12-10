import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AimRound } from '../public/js/aim-round.mjs';

test('only active rounds accept shots, and accuracy includes misses', () => {
  const round = new AimRound();
  assert.equal(round.shoot(true, 0), false);
  round.start(100);
  round.shoot(false, 200);
  round.shoot(true, 400);
  round.shoot(true, 1000);
  assert.deepEqual(round.summary(), { hits: 2, misses: 1, accuracy: 67, averageMs: 450 });
  assert.equal(round.remaining(1100), 29000);
});

test('late events cannot score even if a delayed timer has not fired', () => {
  const round = new AimRound();
  round.start(0);
  round.shoot(true, 29999);
  assert.equal(round.shoot(true, 30000), false);
  assert.equal(round.shoot(false, 31000), false);
  assert.equal(round.state, 'complete');
  assert.equal(round.hits, 1);
  assert.equal(round.misses, 0);
});

test('no-shot and no-hit rounds have meaningful empty statistics', () => {
  const round = new AimRound();
  round.start(0);
  assert.deepEqual(round.summary(), { hits: 0, misses: 0, accuracy: null, averageMs: null });
  round.shoot(false, 200);
  assert.deepEqual(round.summary(), { hits: 0, misses: 1, accuracy: 0, averageMs: null });
  round.tick(30000);
  assert.equal(round.state, 'complete');
});

test('cancellation prevents scoring and restart clears the previous round', () => {
  const round = new AimRound();
  round.start(0);
  round.shoot(true, 300);
  round.cancel();
  assert.equal(round.shoot(true, 400), false);
  assert.equal(round.state, 'cancelled');
  round.start(1000);
  assert.equal(round.remaining(1000), 30000);
  assert.deepEqual(round.summary(), { hits: 0, misses: 0, accuracy: null, averageMs: null });
  round.shoot(true, 1200);
  assert.equal(round.summary().averageMs, 200);
});

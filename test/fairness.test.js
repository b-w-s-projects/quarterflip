const { test } = require('node:test');
const assert = require('node:assert');
const qf = require('../app.js');

test('a flip only ever yields Heads or Tails', () => {
  for (let i = 0; i < 5000; i++) {
    const side = qf.flip();
    assert.ok(side === qf.HEADS || side === qf.TAILS, `unexpected side: ${side}`);
  }
});

test('the byte->side mapping is an exact 128/128 split across all 256 bytes', () => {
  let heads = 0;
  let tails = 0;
  for (let b = 0; b < 256; b++) {
    const side = qf.flip(() => b);
    if (side === qf.HEADS) heads++;
    else tails++;
  }
  assert.strictEqual(heads, 128, 'heads should map from exactly half the byte range');
  assert.strictEqual(tails, 128, 'tails should map from exactly half the byte range');
});

test('crypto-backed flips stay within 5 sigma of a fair coin', () => {
  const n = 200000;
  let heads = 0;
  for (let i = 0; i < n; i++) {
    if (qf.flip() === qf.HEADS) heads++;
  }
  const expected = n / 2;
  const sigma = Math.sqrt(n * 0.25);
  const z = Math.abs(heads - expected) / sigma;
  assert.ok(
    z < 5,
    `observed ${heads}/${n} heads (z=${z.toFixed(2)}) — outside 5 sigma of fair`
  );
});

test('runs are not obviously autocorrelated (lag-1 independence)', () => {
  const n = 100000;
  let prev = qf.flip();
  let same = 0;
  for (let i = 1; i < n; i++) {
    const cur = qf.flip();
    if (cur === prev) same++;
    prev = cur;
  }
  const trials = n - 1;
  const sigma = Math.sqrt(trials * 0.25);
  const z = Math.abs(same - trials / 2) / sigma;
  assert.ok(z < 5, `consecutive-match rate off by z=${z.toFixed(2)}`);
});

test('randomByte throws a clear error when crypto is unavailable', () => {
  assert.throws(() => qf.randomByte({}), /getRandomValues is unavailable/);
});

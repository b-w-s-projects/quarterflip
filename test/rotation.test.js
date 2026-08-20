const { test } = require('node:test');
const assert = require('node:assert');
const qf = require('../app.js');

test('the coin always lands on the face the flip decided', () => {
  let current = 0;
  for (let i = 0; i < 2000; i++) {
    const side = qf.flip();
    const spins = 4 + (i % 3);
    const next = qf.targetRotation(current, side, spins);
    assert.strictEqual(
      qf.faceAt(next),
      side,
      `rotation ${next} from ${current} should show ${side}`
    );
    current = next;
  }
});

test('every flip advances by at least the requested number of full spins', () => {
  let current = 0;
  for (let i = 0; i < 500; i++) {
    const side = i % 2 ? qf.TAILS : qf.HEADS;
    const spins = 4;
    const next = qf.targetRotation(current, side, spins);
    assert.ok(next - current >= spins * 360, `only advanced ${next - current}deg`);
    assert.ok(next - current < (spins + 1) * 360, `overshot: ${next - current}deg`);
    current = next;
  }
});

test('rotation stays monotonic so the coin never visibly reverses', () => {
  let current = 0;
  for (let i = 0; i < 1000; i++) {
    const next = qf.targetRotation(current, qf.flip(), 5);
    assert.ok(next > current, 'rotation must only increase');
    current = next;
  }
});

test('faceAt reports the right face at the boundaries', () => {
  assert.strictEqual(qf.faceAt(0), qf.HEADS);
  assert.strictEqual(qf.faceAt(360), qf.HEADS);
  assert.strictEqual(qf.faceAt(-360), qf.HEADS);
  assert.strictEqual(qf.faceAt(180), qf.TAILS);
  assert.strictEqual(qf.faceAt(540), qf.TAILS);
  assert.strictEqual(qf.faceAt(-180), qf.TAILS);
  assert.strictEqual(qf.faceAt(90), 'Edge');
});

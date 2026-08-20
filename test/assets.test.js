const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

test('every local asset referenced by index.html exists on disk', () => {
  const refs = [...html.matchAll(/(?:href|src)="([^"#:]+)"/g)]
    .map((m) => m[1])
    .filter((r) => !r.startsWith('http') && !r.startsWith('//'));
  assert.ok(refs.length >= 4, `expected several local refs, found ${refs.length}`);
  for (const ref of refs) {
    assert.ok(fs.existsSync(path.join(root, ref)), `missing asset: ${ref}`);
  }
});

test('every icon the manifest declares exists', () => {
  const manifest = JSON.parse(
    fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8')
  );
  for (const icon of manifest.icons) {
    assert.ok(fs.existsSync(path.join(root, icon.src)), `missing icon: ${icon.src}`);
  }
  assert.strictEqual(manifest.display, 'standalone');
});

test('vercel.json is valid JSON', () => {
  JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
});

test('the DOM ids app.js reaches for are present in the markup', () => {
  for (const id of ['coin', 'toss', 'shadow', 'result', 'flipBtn']) {
    assert.ok(html.includes(`id="${id}"`), `index.html is missing #${id}`);
  }
});

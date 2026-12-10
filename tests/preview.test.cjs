// Real Express HTTP checks; deployed browser checks remain a separate release gate.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const app = require('../server');
let server;
let base;

before(async () => {
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => {
  if (server) await new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
    server.closeAllConnections();
  });
});

const valid = { game: 'reaction', mode: 'normal', trialsMs: [240, 260, 250, 270, 245], falseStarts: 1 };

test('mounted preview scores a complete test and disables response caching', async () => {
  const response = await fetch(`${base}/api/tests/preview`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(valid)
  });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await response.json(), { scoreMs: 250, trialCount: 5 });
});

const rejected = [
  ['empty object', {}, 400, 'INVALID_INPUT'],
  ['incomplete trials', { ...valid, trialsMs: [250] }, 400, 'INVALID_INPUT'],
  ['fractional time', { ...valid, trialsMs: [240, 260, 250.5, 270, 245] }, 400, 'INVALID_INPUT'],
  ['out-of-range time', { ...valid, trialsMs: [99, 260, 250, 270, 245] }, 400, 'INVALID_INPUT'],
  ['invalid false starts', { ...valid, falseStarts: -1 }, 400, 'INVALID_INPUT'],
  ['unsupported mode', { ...valid, mode: 'distraction' }, 400, 'INVALID_INPUT'],
  ['client-supplied score', { ...valid, scoreMs: 1 }, 400, 'INVALID_INPUT'],
  ['malformed JSON', '{', 400, 'INVALID_JSON'],
  ['empty body', '', 400, 'INVALID_INPUT'],
  ['oversized JSON', JSON.stringify({ padding: 'x'.repeat(9000) }), 413, 'PAYLOAD_TOO_LARGE'],
];
for (const [label, input, status, code] of rejected) {
  test(`preview rejects ${label}`, async () => {
    const response = await fetch(`${base}/api/tests/preview`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: typeof input === 'string' ? input : JSON.stringify(input)
    });
    assert.equal(response.status, status);
    const result = await response.json();
    assert.equal(result.error.code, code);
    assert.equal(typeof result.error.message, 'string');
  });
}

test('preview rejects wrong and missing content type', async () => {
  for (const headers of [{ 'Content-Type': 'text/plain' }, {}]) {
    const response = await fetch(`${base}/api/tests/preview`, {
      method: 'POST', headers, body: JSON.stringify(valid)
    });
    assert.equal(response.status, 415);
    assert.equal((await response.json()).error.code, 'UNSUPPORTED_MEDIA_TYPE');
  }
});

test('game, assets, health and API fallback coexist', async () => {
  for (const url of ['/', '/css/styles.css', '/js/game.js', '/deployment.html', '/aim-trainer.html', '/css/aim-trainer.css', '/js/aim-trainer.js', '/js/aim-round.mjs']) {
    const response = await fetch(base + url);
    assert.equal(response.status, 200, url);
    if (url === '/') assert.match(await response.text(), /id="play-area"/);
  }
  const health = await fetch(`${base}/api/health`);
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { status: 'ok' });
  const missing = await fetch(`${base}/api/missing`);
  assert.equal(missing.status, 404);
  assert.equal((await missing.json()).error.code, 'NOT_FOUND');
});

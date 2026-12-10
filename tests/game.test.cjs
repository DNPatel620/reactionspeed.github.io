// Deterministic logic checks, not a substitute for browser/deployed manual QA.
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const source = readFileSync(join(__dirname, '../public/js/game.js'), 'utf8');

// Execute B's published handler unchanged; only Express registration/transport is
// stubbed here. This checks C/B compatibility, not real HTTP or body parsing.
let previewHandler;
const routeModule = { exports: {} };
vm.runInNewContext(readFileSync(join(__dirname, '../routes/results.js'), 'utf8'), {
  module: routeModule,
  require(name) {
    assert.equal(name, 'express');
    return { Router: () => ({ post(path, handler) {
      assert.equal(path, '/tests/preview'); previewHandler = handler;
    } }) };
  },
});
async function actualPreview(url, options) {
  assert.equal(url, '/api/tests/preview');
  let status = 200;
  let body;
  previewHandler({ body: JSON.parse(options.body), get: () => options.headers['Content-Type'] }, {
    status(value) { status = value; return this; }, json(value) { body = value; return this; },
  });
  return { ok: status === 200, status, json: async () => body };
}

function setup(fetchImpl = actualPreview) {
  const elements = new Map();
  const listeners = new Map();
  const timers = new Map();
  let now = 0;
  let nextId = 0;
  let sent = null;
  function element(id) {
    if (!elements.has(id)) elements.set(id, {
      textContent: '', hidden: false, dataset: {}, children: [],
      lastElementChild: { textContent: '' }, setAttribute() {}, removeAttribute() {}, focus() {},
      addEventListener(type, fn) { listeners.set(`${id}:${type}`, fn); },
    });
    return elements.get(id);
  }
  element('trial-list').children = Array.from({ length: 5 }, (_, i) => element(`trial-${i}`));
  const document = { hidden: false, getElementById: element, addEventListener(type, fn) { listeners.set(`document:${type}`, fn); } };
  const context = vm.createContext({
    document, window: { addEventListener(type, fn) { listeners.set(`window:${type}`, fn); } },
    performance: { now: () => now }, AbortController, TypeError,
    setTimeout(fn, delay) { const id = ++nextId; timers.set(id, { fn, delay }); return id; },
    clearTimeout(id) { timers.delete(id); },
    fetch: async (url, options) => { sent = { url, body: JSON.parse(options.body) }; return fetchImpl(url, options); },
  });
  vm.runInContext(source.replace('export function', 'function'), context);
  return {
    element, document, timers,
    emit(target, type, data = {}) { listeners.get(`${target}:${type}`)({ preventDefault() {}, ...data }); },
    activate() { listeners.get('play-area:click')({ detail: 0 }); },
    signal() { const entry = [...timers.entries()].find(([, t]) => t.delay >= 2000 && t.delay <= 5000); assert.ok(entry, 'random wait exists'); timers.delete(entry[0]); entry[1].fn(); },
    advance(ms) { now += ms; },
    payload() { return vm.runInContext('getCompletedTest()', context); },
    sent() { return sent; },
  };
}

async function run() {
  const game = setup();
  assert.equal(game.payload(), null);
  for (const time of [240, 260, 250, 270, 245]) {
    game.activate(); game.signal(); game.advance(time); game.activate();
  }
  await new Promise(setImmediate);
  assert.equal(game.element('score').textContent, 250);
  assert.deepEqual(JSON.parse(JSON.stringify(game.payload())).trialsMs, [240, 260, 250, 270, 245]);
  assert.equal(game.sent().url, '/api/tests/preview');
  assert.equal(game.sent().body.falseStarts, 0);
  assert.match(game.element('server-status').textContent, /Server response: 250 ms/);
  const copy = game.payload(); copy.trialsMs[0] = 999;
  assert.equal(game.payload().trialsMs[0], 240);

  const early = setup(); early.activate(); early.activate();
  assert.equal(early.element('play-area').dataset.state, 'false-start');
  assert.equal(early.element('false-starts').textContent, 1);
  assert.equal(early.timers.size, 0);
  early.activate(); early.signal(); early.advance(99); early.activate();
  assert.equal(early.element('play-area').dataset.state, 'rejected');
  assert.equal(early.payload(), null);
  early.activate(); early.document.hidden = true; early.emit('document', 'visibilitychange');
  assert.equal(early.element('play-area').dataset.state, 'cancelled');
  assert.equal(early.timers.size, 0);

  const keyboard = setup();
  keyboard.emit('play-area', 'keydown', { code: 'Space', repeat: false });
  keyboard.emit('play-area', 'keydown', { code: 'Space', repeat: true });
  keyboard.emit('play-area', 'click', { detail: 0 });
  assert.equal(keyboard.element('play-area').dataset.state, 'waiting');
  keyboard.emit('window', 'keyup', { code: 'Space' });
  keyboard.signal(); keyboard.advance(200);
  keyboard.emit('play-area', 'pointerdown', { isPrimary: true, button: 0 });
  keyboard.emit('window', 'pointerup'); keyboard.emit('play-area', 'click', { detail: 1 });
  assert.equal(keyboard.element('play-area').dataset.state, 'trial-result');

  const failure = setup(async () => ({ ok: false, status: 404, json: async () => ({ error: { message: 'Route unavailable' } }) }));
  for (let i = 0; i < 5; i++) { failure.activate(); failure.signal(); failure.advance(250); failure.activate(); }
  await new Promise(setImmediate);
  assert.equal(failure.element('retry-preview').hidden, false);
  assert.equal(failure.element('server-status').textContent, 'Route unavailable');
  assert.ok(failure.payload());

  let resolveResponse;
  const stale = setup(() => new Promise(resolve => { resolveResponse = resolve; }));
  for (let i = 0; i < 5; i++) { stale.activate(); stale.signal(); stale.advance(250); stale.activate(); }
  stale.emit('restart', 'click');
  resolveResponse({ ok: true, json: async () => ({ scoreMs: 250, trialCount: 5 }) });
  await new Promise(setImmediate);
  assert.equal(stale.payload(), null);
  assert.equal(stale.element('verification').hidden, true);
  assert.equal(stale.element('server-status').textContent, '');

  const navigation = setup(); navigation.activate(); navigation.emit('window', 'pagehide');
  assert.equal(navigation.element('play-area').dataset.state, 'cancelled');
  assert.equal(navigation.timers.size, 0);
  navigation.activate(); navigation.signal(); navigation.advance(250); navigation.activate();
  assert.equal(navigation.element('play-area').dataset.state, 'trial-result');

  const mismatch = setup(async () => ({ ok: true, json: async () => ({ scoreMs: 300, trialCount: 5 }) }));
  for (let i = 0; i < 5; i++) { mismatch.activate(); mismatch.signal(); mismatch.advance(250); mismatch.activate(); }
  await new Promise(setImmediate);
  assert.match(mismatch.element('server-status').textContent, /differs/);
  assert.equal(mismatch.element('retry-preview').hidden, false);

  let finishInterrupted;
  const interrupted = setup(() => new Promise(resolve => { finishInterrupted = resolve; }));
  for (let i = 0; i < 5; i++) { interrupted.activate(); interrupted.signal(); interrupted.advance(250); interrupted.activate(); }
  interrupted.emit('window', 'pagehide');
  assert.match(interrupted.element('server-status').textContent, /interrupted/);
  assert.equal(interrupted.element('retry-preview').hidden, false);
  finishInterrupted({ ok: true, json: async () => ({ scoreMs: 250, trialCount: 5 }) });
  await new Promise(setImmediate);
  assert.match(interrupted.element('server-status').textContent, /interrupted/);

  const boundaries = setup();
  for (const time of [100, 2000, 250, 250, 250]) { boundaries.activate(); boundaries.signal(); boundaries.advance(time); boundaries.activate(); }
  await new Promise(setImmediate);
  assert.match(boundaries.element('server-status').textContent, /Server response: 250 ms/);
  console.log('PASS: C game against B preview handler, scoring/payload, copy isolation, false starts, range/boundaries, cancellation, repeated/mixed input, preview failure/mismatch, restart and navigation recovery.');
}
run().catch(error => { console.error(error); process.exitCode = 1; });

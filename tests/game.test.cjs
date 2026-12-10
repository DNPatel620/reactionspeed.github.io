// Deterministic logic checks, not a substitute for browser/deployed manual QA.
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const source = readFileSync(join(__dirname, '../public/js/game.js'), 'utf8');

function setup(fetchImpl = async () => ({ ok: true, json: async () => ({ scoreMs: 250, trialCount: 5 }) })) {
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
    fetch: async (url, options) => { sent = { url, body: JSON.parse(options.body) }; return fetchImpl(); },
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
  console.log('PASS: five-trial scoring/payload, copy isolation, false starts, range, cancellation, repeated/mixed input, preview failure, stale response after restart.');
}
run().catch(error => { console.error(error); process.exitCode = 1; });

// Simulated DOM checks verify event wiring, not rendered browser layout.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

async function setup() {
  const { AimRound } = await import('../public/js/aim-round.mjs');
  const elements = new Map();
  const handlers = new Map();
  const intervals = new Map();
  let now = 0;
  let next = 0;
  function element(id) {
    if (!elements.has(id)) elements.set(id, {
      textContent: '', hidden: false, style: {},
      clientWidth: 300, clientHeight: 360, offsetWidth: 56, offsetHeight: 56,
      focus() {}, addEventListener(type, fn) { handlers.set(`${id}:${type}`, fn); }
    });
    return elements.get(id);
  }
  const document = { hidden: false, getElementById: element, addEventListener(type, fn) { handlers.set(`document:${type}`, fn); } };
  const source = readFileSync(join(__dirname, '../public/js/aim-trainer.js'), 'utf8').replace(/^import .*;\r?\n/, '');
  const context = vm.createContext({
    AimRound, document, performance: { now: () => now },
    window: { addEventListener(type, fn) { handlers.set(`window:${type}`, fn); } },
    setInterval(fn) { const id = ++next; intervals.set(id, fn); return id; },
    clearInterval(id) { intervals.delete(id); }
  });
  vm.runInContext(source, context);
  return {
    element, document, intervals,
    emit(key, event = {}) { handlers.get(key)(event); },
    time(value) { now = value; },
    hit() { handlers.get('aim-arena:pointerdown')({ isPrimary: true, button: 0, target: { closest: () => element('aim-target') } }); }
  };
}

test('pointer hit scores once, keyboard works, and a missed shot affects accuracy', async () => {
  const ui = await setup();
  ui.emit('aim-start:click');
  ui.time(250);
  ui.hit();
  ui.emit('aim-target:click', { detail: 1 });
  assert.equal(ui.element('aim-hits').textContent, 1);
  assert.ok(parseFloat(ui.element('aim-target').style.left) <= 244);
  ui.time(500);
  ui.emit('aim-target:click', { detail: 0 });
  ui.emit('aim-arena:pointerdown', { isPrimary: true, button: 0, target: { closest: () => null } });
  assert.equal(ui.element('aim-hits').textContent, 2);
  assert.equal(ui.element('aim-misses').textContent, 1);
  assert.equal(ui.element('aim-accuracy').textContent, '67%');
  assert.equal(ui.element('aim-average').textContent, '250 ms');
});

test('restarting replaces the timer and timeout hides the target', async () => {
  const ui = await setup();
  ui.emit('aim-start:click');
  ui.time(100);
  ui.hit();
  ui.emit('aim-start:click');
  assert.equal(ui.intervals.size, 1);
  assert.equal(ui.element('aim-hits').textContent, 0);
  ui.time(30100);
  [...ui.intervals.values()][0]();
  assert.equal(ui.intervals.size, 0);
  assert.equal(ui.element('aim-target').hidden, true);
  assert.equal(ui.element('aim-round-label').textContent, 'Round complete');
  ui.hit();
  assert.equal(ui.element('aim-hits').textContent, 0);
});

test('leaving the tab cancels the round and permits a fresh start', async () => {
  const ui = await setup();
  ui.emit('aim-start:click');
  ui.document.hidden = true;
  ui.emit('document:visibilitychange');
  assert.equal(ui.intervals.size, 0);
  assert.equal(ui.element('aim-round-label').textContent, 'Round cancelled');
  assert.equal(ui.element('aim-target').hidden, true);
  ui.document.hidden = false;
  ui.emit('aim-start:click');
  assert.equal(ui.element('aim-target').hidden, false);
  assert.equal(ui.intervals.size, 1);
});

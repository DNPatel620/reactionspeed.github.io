import { AimRound } from './aim-round.mjs';

const $ = (id) => document.getElementById(id);
const round = new AimRound();
const arena = $('aim-arena');
const target = $('aim-target');
const start = $('aim-start');
const restart = $('aim-restart');
let ticker = null;

function renderStats() {
  const result = round.summary();
  $('aim-hits').textContent = result.hits;
  $('aim-misses').textContent = result.misses;
  $('aim-accuracy').textContent = result.accuracy === null ? '—' : `${result.accuracy}%`;
  $('aim-average').textContent = result.averageMs === null ? '—' : `${result.averageMs} ms`;
}

function moveTarget() {
  // Work in pixels to keep the entire target, including its focus ring, in bounds.
  const padding = 8;
  const width = Math.max(0, arena.clientWidth - target.offsetWidth - 2 * padding);
  const height = Math.max(0, arena.clientHeight - target.offsetHeight - 2 * padding);
  target.style.left = `${padding + Math.random() * width}px`;
  target.style.top = `${padding + Math.random() * height}px`;
}

function centerTarget() {
  target.style.left = `${Math.max(8, (arena.clientWidth - target.offsetWidth) / 2)}px`;
  target.style.top = `${Math.max(8, (arena.clientHeight - target.offsetHeight) / 2)}px`;
}

function finish(cancelled = false) {
  clearInterval(ticker);
  ticker = null;
  target.hidden = true;
  restart.hidden = true;
  $('aim-overlay').hidden = false;
  $('aim-round-label').textContent = cancelled ? 'Round cancelled' : 'Round complete';
  $('aim-title').textContent = cancelled ? 'Ready for a fresh start?' : 'Time. Nice focus.';
  $('aim-hint').textContent = cancelled ? 'Leaving the game cancels the round. Start again when ready.' : 'Try again and find your rhythm.';
  $('aim-summary').textContent = cancelled ? 'Partial results · round cancelled' : 'Final results · 30-second round';
  $('aim-status').textContent = cancelled ? 'Round cancelled because the page was hidden or left. Partial results are not a completed score.' : `Round complete. ${round.hits} targets hit and ${round.misses} misses. Results are not saved.`;
  start.textContent = 'Play again';
  if (!cancelled) {
    $('aim-time').textContent = '0.0 s';
    start.focus({ preventScroll: true });
  }
  renderStats();
}

function tick() {
  round.tick(performance.now());
  if (round.state === 'complete') return finish();
  $('aim-time').textContent = `${(round.remaining(performance.now()) / 1000).toFixed(1)} s`;
}

function armRound() {
  clearInterval(ticker);
  ticker = null;
  round.arm();
  $('aim-overlay').hidden = true;
  target.hidden = false;
  restart.hidden = false;
  $('aim-round-label').textContent = 'Hit the center target to begin';
  $('aim-summary').textContent = 'Ready · clock has not started';
  $('aim-status').textContent = 'Hit the center target to start the 30-second timer. This starter target is not scored.';
  $('aim-time').textContent = '30.0 s';
  target.setAttribute('aria-label', 'Start timer: hit center target');
  centerTarget();
  renderStats();
  target.focus({ preventScroll: true });
}
start.addEventListener('click', armRound);
restart.addEventListener('click', armRound);

function shoot(hit) {
  if (round.state === 'armed') {
    if (!hit) return;
    round.start(performance.now());
    target.setAttribute('aria-label', 'Hit target');
    $('aim-round-label').textContent = 'Round in progress';
    $('aim-summary').textContent = 'Live results · keep going';
    $('aim-status').textContent = 'Clock started. Hit targets; shots outside the circle count as misses.';
    moveTarget();
    tick();
    ticker = setInterval(tick, 100);
    return;
  }
  if (!round.shoot(hit, performance.now())) {
    if (round.state === 'complete' && ticker !== null) finish();
    return;
  }
  renderStats();
  if (hit) moveTarget();
}

arena.addEventListener('pointerdown', (event) => {
  if (!event.isPrimary || event.button !== 0 || !['armed', 'playing'].includes(round.state)) return;
  // Pointer input is counted here only; the synthesized click is ignored below.
  shoot(event.target.closest('#aim-target') === target);
});
target.addEventListener('click', (event) => {
  // Native keyboard/assistive activation; avoids double-counting pointer clicks.
  if (event.detail === 0) shoot(true);
});
target.addEventListener('keydown', (event) => {
  if (event.repeat && (event.key === 'Enter' || event.key === ' ')) event.preventDefault();
});

window.addEventListener('resize', () => {
  if (round.state === 'playing') moveTarget();
  else if (round.state === 'armed') centerTarget();
});
function cancelRound() {
  if (!['armed', 'playing'].includes(round.state)) return;
  round.cancel();
  finish(true);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) cancelRound(); });
window.addEventListener('pagehide', cancelRound);

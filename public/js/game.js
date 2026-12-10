// The game owns timing; the server owns validation and the authoritative score.
const $ = (id) => document.getElementById(id);
const play = $('play-area');
const trials = [];
let state = 'ready';
let falseStarts = 0;
let signalAt = 0;
let timer = null;
let generation = 0;
let request = null;
let keyHeld = false;
let pointerHeld = false;

export function getCompletedTest() {
  return trials.length === 5
    ? { game: 'reaction', mode: 'normal', trialsMs: [...trials], falseStarts }
    : null;
}

function show(next, title, hint, message, symbol = '+') {
  state = next;
  play.dataset.state = next;
  $('play-title').textContent = title;
  $('play-hint').textContent = hint;
  $('play-symbol').textContent = symbol;
  $('game-instructions').textContent = message;
  $('trial-progress').textContent = trials.length === 5 ? '5 of 5 complete' : `Trial ${trials.length + 1} of 5`;
  $('false-starts').textContent = falseStarts;
}

function clearTrial() {
  clearTimeout(timer);
  timer = null;
  generation += 1;
}

function startTrial() {
  clearTrial();
  const current = generation;
  show('waiting', 'Wait for it…', 'Respond only when you see GO', 'Wait for GO. An early response will retry this trial.', '···');
  timer = setTimeout(() => {
    if (current !== generation || document.hidden) return;
    show('signal', 'GO', 'Click, tap, or press Space now', 'GO. Respond now.', '!');
    signalAt = performance.now();
    timer = null;
  }, 2000 + Math.random() * 3000);
}

function completeTrial() {
  const elapsed = performance.now() - signalAt;
  clearTrial();
  if (elapsed < 100 || elapsed > 2000) {
    show('rejected', 'Let’s retry that', 'Activate to try this trial again', 'That response was outside the 100–2000 ms game range. It was not counted.', '↻');
    return;
  }
  const rounded = Math.round(elapsed);
  trials.push(rounded);
  const item = $('trial-list').children[trials.length - 1];
  item.lastElementChild.textContent = `${rounded} ms`;
  item.setAttribute('data-complete', '');
  if (trials.length < 5) {
    show('trial-result', `${rounded} ms`, 'Activate to start the next trial', `Trial ${trials.length} recorded: ${rounded} milliseconds. Start the next trial when ready.`, '✓');
    return;
  }
  const median = [...trials].sort((a, b) => a - b)[2];
  $('score').textContent = median;
  $('score-label').textContent = 'Local median · lower is better';
  show('complete', 'Nice focus.', 'Use Restart test to play again', `Five trials complete. Your local median is ${median} milliseconds.`, '✓');
  void verifyPreview();
}

function activate() {
  if (document.hidden) return;
  if (state === 'complete') return;
  if (state === 'waiting') {
    clearTrial();
    falseStarts += 1;
    show('false-start', 'A little too soon', 'Activate to retry this trial', 'False start. Wait for GO next time. This trial did not count.', '↻');
  } else if (state === 'signal') {
    completeTrial();
  } else {
    startTrial();
  }
}

async function verifyPreview() {
  const payload = getCompletedTest();
  if (!payload || request) return;
  const current = generation;
  const controller = new AbortController();
  request = controller;
  const timeout = setTimeout(() => controller.abort(), 10000);
  $('verification').hidden = false;
  $('retry-preview').hidden = true;
  $('server-status').textContent = 'Verifying your result with the server…';
  try {
    const response = await fetch('/api/tests/preview', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload), signal: controller.signal,
    });
    const data = await response.json().catch(() => null);
    if (!response.ok) {
      const message = typeof data?.error?.message === 'string'
        ? data.error.message.slice(0, 300)
        : `Server verification is unavailable (HTTP ${response.status}). Your local result is still shown.`;
      throw new Error(message);
    }
    if (!data || data.trialCount !== 5 || !Number.isInteger(data.scoreMs) || data.scoreMs < 100 || data.scoreMs > 2000) {
      throw new Error('The server returned an unexpected result. Please retry verification.');
    }
    if (current !== generation) return;
    if (data.scoreMs !== [...trials].sort((a, b) => a - b)[2]) {
      throw new Error('The server score differs from your local median. Your result is retained; retry verification or report the discrepancy.');
    }
    $('server-status').textContent = `Server response: ${data.scoreMs} ms median across ${data.trialCount} trials. Practice results are not saved.`;
  } catch (error) {
    if (current !== generation) return;
    $('server-status').textContent = controller.signal.aborted
      ? 'Verification timed out. Your completed test is still here; try again.'
      : error instanceof TypeError
        ? 'Could not reach the server. Your completed test is still here; try again.'
        : error.message;
    $('retry-preview').hidden = false;
  } finally {
    clearTimeout(timeout);
    if (request === controller) request = null;
  }
}

function restart() {
  clearTrial();
  request?.abort();
  request = null;
  trials.length = 0;
  falseStarts = 0;
  for (const item of $('trial-list').children) {
    item.lastElementChild.textContent = '—';
    item.removeAttribute('data-complete');
  }
  $('score').textContent = '—';
  $('score-label').textContent = 'Available after five valid trials';
  $('verification').hidden = true;
  $('server-status').textContent = '';
  show('ready', 'Ready when you are', 'Click, tap, or press Space to begin', 'Start a trial, wait for GO, then respond. Clicking early means trying that trial again.');
  play.focus();
}

// Timing starts on press, not release. Suppress the subsequent native click.
play.addEventListener('pointerdown', (event) => {
  if (!event.isPrimary || event.button !== 0 || pointerHeld || keyHeld) return;
  pointerHeld = true;
  play.focus();
  activate();
});
window.addEventListener('pointerup', () => { pointerHeld = false; });
window.addEventListener('pointercancel', () => { pointerHeld = false; });
play.addEventListener('keydown', (event) => {
  if (event.code !== 'Space' && event.code !== 'Enter') return;
  event.preventDefault();
  if (event.repeat || keyHeld || pointerHeld) return;
  keyHeld = true;
  activate();
});
window.addEventListener('keyup', (event) => {
  if (event.code === 'Space' || event.code === 'Enter') keyHeld = false;
});
play.addEventListener('click', (event) => {
  // Assistive technology can activate a button without pointer/key events.
  if (event.detail === 0 && !keyHeld && !pointerHeld) activate();
});
window.addEventListener('blur', () => { keyHeld = false; pointerHeld = false; });
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) return;
  keyHeld = false;
  pointerHeld = false;
  if (state === 'waiting' || state === 'signal') {
    clearTrial();
    show('cancelled', 'Take your time.', 'Activate to retry this trial', 'The active trial was cancelled when you left the tab. Previous valid times are kept.', '↻');
  }
});
window.addEventListener('pagehide', () => {
  // A page may return from the browser's back/forward cache without reloading.
  clearTrial();
  keyHeld = false;
  pointerHeld = false;
  if (state === 'waiting' || state === 'signal') {
    show('cancelled', 'Take your time.', 'Activate to retry this trial', 'The active trial was cancelled when you left the page. Previous valid times are kept.', '↻');
  }
  if (request) {
    request.abort();
    request = null;
    $('server-status').textContent = 'Verification was interrupted when you left the page. Your completed test is still here; retry verification.';
    $('retry-preview').hidden = false;
  }
});
$('restart').addEventListener('click', restart);
$('retry-preview').addEventListener('click', () => { void verifyPreview(); });

// Timing and scoring are separate from the DOM so the round can be verified.
export class AimRound {
  constructor(durationMs = 30000) {
    this.durationMs = durationMs;
    this.state = 'ready';
    this.hits = 0;
    this.misses = 0;
    this.hitTimes = [];
  }
  arm() {
    this.state = 'armed';
    this.startedAt = null;
    this.targetAt = null;
    this.hits = 0;
    this.misses = 0;
    this.hitTimes = [];
  }
  start(now) {
    this.arm();
    this.state = 'playing';
    this.startedAt = now;
    this.targetAt = now;
  }
  remaining(now) {
    if (this.state === 'armed') return this.durationMs;
    return this.state === 'playing' ? Math.max(0, this.durationMs - (now - this.startedAt)) : 0;
  }
  tick(now) {
    if (this.state === 'playing' && this.remaining(now) === 0) this.state = 'complete';
  }
  shoot(hit, now) {
    this.tick(now);
    if (this.state !== 'playing') return false;
    if (hit) {
      this.hits += 1;
      this.hitTimes.push(Math.max(0, now - this.targetAt));
      this.targetAt = now;
    } else this.misses += 1;
    return true;
  }
  cancel() {
    if (this.state === 'playing' || this.state === 'armed') this.state = 'cancelled';
  }
  summary() {
    const shots = this.hits + this.misses;
    return {
      hits: this.hits, misses: this.misses,
      accuracy: shots ? Math.round(this.hits / shots * 100) : null,
      averageMs: this.hits ? Math.round(this.hitTimes.reduce((a, b) => a + b, 0) / this.hits) : null
    };
  }
}

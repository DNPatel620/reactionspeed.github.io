# Segment A response to the database and game handoffs

Updated December 10, 2026. A reviewed B's proposal from `5fa4fea` and C's game
from `c614d98`. The preview route and game are integrated on `member-a/deployment`;
production verification remains pending. This records A's decisions and requested
signatures for B to acknowledge, not completed account/database implementation.

## Preview and game integration

A accepts B's exact four-field preview payload: reaction game, normal mode, five
integer milliseconds in the inclusive 100 to 2000 range, and nonnegative safe
integer falseStarts. B's `router` is mounted at `/api` before the API 404 handler.
Its median response matches C's current game. No database or authentication is
needed for practice. C's own payload and retry implementation are preserved.

Real local HTTP checks pass for the median fixture, invalid values/fields, empty
body, malformed JSON, oversized JSON, unsupported content type, assets, health and
unknown API routes. C's deterministic game checks also pass. No new phone/laptop
browser checks or production game checks have been executed by this task.

## Database direction

A accepts Neon PostgreSQL as B's proposed free/no-card direction and `pg` as the
requested Node driver, subject to B confirming the actual free signup and limits.
No database account was created or credentials configured by A. B can plan the
schema now; persistent features follow the deployed preview/game gate.

Use `db/index.js` with `query(text, values)` and
`withTransaction(async (client) => ...)`. Transaction callbacks use the same client
for all queries; commit on success, rollback on failure, always release. Return
standard pg query results. Use a small reusable Pool per process with finite
connection/query timeouts; B should state the chosen limits and rationale in its
handoff. Do not create an unbounded pool or call pool.end() after every request.

Runtime reads the pooled TLS URL from `process.env.DATABASE_URL`. Migrations may
use a separate `DIRECT_DATABASE_URL` environment variable, documented with no
actual URL. Preserve provider TLS verification; never disable certificate checks.
No additional dependency is needed until database implementation starts. A will
add the agreed driver then, preserving shared package ownership.

References reviewed for this direction:
[Neon free-plan FAQ](https://neon.com/faqs) and
[connection pooling documentation](https://neon.com/docs/connect/connection-pooling).
The provider documents pooled runtime connections and direct connections for
migrations. B must still confirm the actual account's plan and deployment settings.

## User query interface requested from B

Use PostgreSQL UUIDs as opaque string IDs and UTC timestamptz dates. Proposed
`db/users.js` exports:

- `createUser({ username, normalizedUsername, passwordHash })` returns
  `{ id, username, createdAt }`.
- `findUserByNormalizedUsername(normalizedUsername)` returns
  `{ id, username, passwordHash, createdAt }` or null, for server-side login only.
- `findUserById(id)` returns `{ id, username, createdAt }` or null.

The database enforces a unique normalized username. Convert that constraint's
violation to `error.code = 'DUPLICATE_USERNAME'`; A maps it to HTTP 409. Other
failures propagate to the generic server handler. Do not return hashes to clients.
A validates the agreed 3 to 20 character ASCII username and computes lowercase
normalization. A hashes passwords with bcrypt; B only receives/stores hashes.

## Persistent session interface requested from B

Use a small custom database store rather than an in-memory session fallback.
Proposed `db/sessions.js` exports:

- `createSession({ tokenHash, userId, expiresAt })` persists a new session.
- `findValidSession(tokenHash)` returns `{ userId, expiresAt }` or null; expired
  rows never authenticate.
- `revokeSession(tokenHash)` is idempotent.
- `rotateSession({ oldTokenHash, tokenHash, userId, expiresAt })` revokes the old
  token when present and inserts the new one atomically.
- `deleteExpiredSessions()` supports documented bounded cleanup on use or by an
  explicit maintenance command; authentication must not depend on cleanup timing.

A generates an opaque cryptographically random 32-byte token and stores only its
SHA-256 hash through B. A owns the raw cookie, production Secure/HttpOnly flags,
SameSite=Lax, Path=/, same-origin mutation checks, login rotation, logout clearing
and a fixed seven-day expiry. Raw tokens never appear in SQL rows or logs. A's
middleware resolves a valid session then supplies `req.user = { id, username }`
for B/C's protected routes; unauthenticated requests receive 401 JSON.

## Shared authentication attempt limits

B should provide atomic database-backed counting with expiry, not process-memory
limits. Proposed `consumeAuthAttempt({ keyHash, action, limit, windowSeconds })`
returns `{ allowed, retryAfterSeconds }`. A proposes initial per-address limits
of 10 login attempts and 5 registration attempts per 15 minutes, returning 429
when exceeded. B should confirm concurrency semantics and cleanup before coding.
A will derive a bounded hashed key using an environment secret
`AUTH_RATE_LIMIT_SECRET`; do not persist raw addresses, passwords or usernames in
the attempt store. Trusted request-address extraction on Vercel must be verified
before relying on it. These limits are a starting contract for review.

## Remaining handoffs

- B: acknowledge or revise these signatures in PROJECT_PROGRESS.md; own the
  schema/migrations and data modules, document driver/pool configuration and exact
  setup/migration commands, and supply persistence/expiry test fixtures.
- C: review the integrated game and error/retry behavior against B's real route;
  provide phone/laptop/keyboard checks and confirm the save UUID/history contract
  separately. No save endpoint has been added here.
- A: publish the integration branch for review and Vercel preview, record actual
  deployed results, then add accounts only after the gate and database handoff.
  No main merge or production success is claimed by this integration task.

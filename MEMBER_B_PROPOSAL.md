# Member B: preview and database handoff proposal

Status: proposed for A and C to review, not an agreed or implemented contract.
Prepared 2026-12-10 on `member-b/leaderboards`. Deployment and server-route
verification gates in `PROJECT_PLAN.md` still apply.

## Preview contract for C and A

B proposes accepting exactly `game`, `mode`, `trialsMs`, and `falseStarts`.
`game` must be `reaction`, `mode` must be `normal`, and `trialsMs` must contain
exactly five integer milliseconds from 100 through 2000 inclusive. This matches
C's branch: it checks raw elapsed time before rounding the accepted value. The
false-start count must be a nonnegative safe integer. Reject unknown or missing
fields and incomplete tests. Do not accept a user ID, score or timestamp.

For `[240,260,250,270,245]` and one false start, return HTTP 200 JSON
`{"scoreMs":250,"trialCount":5}`. Sort a copy of the five values and use
the middle value. Invalid inputs receive HTTP 400 and the plan's readable
`{"error":{"code":"INVALID_INPUT","message":"..."}}` shape. Malformed
JSON, oversized bodies and non-JSON content retain the plan's 400, 413 and 415
responses. A owns shared server middleware and router mounting; B will supply
the route and validation after the deployment gate is verified. The same
validation and scoring function should be used by the later save route.

## Database candidate and handoff to A

Propose Neon hosted PostgreSQL on its free plan, subject to team agreement and
checking the current plan limits and signup terms before provisioning. Neon's
[free-plan page](https://neon.com/variable-load) states no credit card is
required and describes built-in connection pooling. No account, database or
credentials were created. Read the connection string only from `DATABASE_URL`.
Use TLS and a pooled connection string suitable for Vercel; confirm exact driver,
pool configuration, migration connection and limits with A before coding.

Proposed module `db/index.js` exposes `query(text, values)` and
`withTransaction(async (client) => ...)`. All values use PostgreSQL placeholders
such as `$1`; transaction queries use the same checked-out client and commit or
roll back together. Missing configuration and database errors propagate to the
server error handler, which returns a generic message and never reveals SQL or
credentials. A owns shared packages and server wiring. A and B must agree on
driver and connection lifetime before these exports become a contract.

Proposed initial schema, implemented later through versioned migrations:

- `users`: opaque ID, display username, normalized unique username, bcrypt
  password hash and creation time. A hashes passwords; B stores only the hash.
- `sessions`: hashed token, user ID and expiry. Agree create, find-valid and
  revoke operations, expiry cleanup, and atomic rotation with A; no memory store.
- `tests`: user ID, submission UUID, game, mode, server timestamp, median and
  false-start count; enforce unique `(user_id, submission_id)`.
- `trials`: test ID, index and integer time, unique by test and index. Save the
  test and five trials in one transaction; identical retries return the existing
  result and a changed payload with the same UUID is rejected.
- An authentication-attempt store may be needed for cross-instance throttling.
  Agree on atomic increment, expiry, keys, limits and cleanup with A before
  choosing its schema; do not rely on process memory.

Proposed user operations: create user, find by normalized username, and find by
ID. Translate the normalized-username uniqueness violation to a domain error
that A maps to 409, without exposing database details. Session operations must
never return a raw stored token. Agree exact signatures, ID types, store/library,
migration commands and test fixtures with A before implementation.

## Result and leaderboard handoff to C

Review C's proposed history item `{id,scoreMs,createdAt,game,mode,falseStarts}`
inside `{results,nextCursor}` and oldest-to-newest recent statistics items. IDs
and cursors are opaque; timestamps are UTC. Queries must scope history to the
authenticated user and distinguish game and mode. C should generate one UUID
per completed test and reuse it when retrying a save; preview does not need it.
These shapes remain proposals until the team agrees.

The leaderboard uses each user's best result per UTC daily or Monday-start
weekly period, ordered by lowest score, earlier completion, then ID. Period
boundaries are start-inclusive and end-exclusive. Verify period edges, ties,
pagination, duplicate submissions and cross-user access on the deployed site.

## Gate and next steps

A's branch reports a successful production connection message, but its testing
log still marks direct health-route and other checks pending. This session could
not reach the deployment. Obtain actual health-route evidence, then have A mount
the preview router and C confirm the contract. Record valid and invalid route
results and phone/laptop game checks before advancing to persistent features.

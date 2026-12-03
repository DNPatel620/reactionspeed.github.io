# Team project progress

All members can use this log to share progress, blockers, and handoffs. Add a
dated entry when claiming work, starting or finishing a task, or discovering a
blocker. Include the branch or PR and evidence for any verification. Keep the
team status table in [PROJECT_PLAN.md](PROJECT_PLAN.md) current as well; record
actual deployed test steps and results in [TESTING.md](TESTING.md). Never put
passwords, database URLs, or other secrets here.

## Current snapshot

| Member | Owner | Work and next handoff | Status / blocker |
| --- | --- | --- | --- |
| A | `DNPatel620` | Foundation deployed; needs B's database and session contract before integrating accounts | Local and production connection verified by user Dec 3; other manual checks pending |
| B | `ps-Gio1117` | Choose a free SQL database; propose schema, migrations, and connection and query interfaces for A and C | Planned; database choice pending; A has verified the foundation connection |
| C | Unclaimed | Define reaction-game screen flow and states; share completed-test payload with B | Planned; statistics requires instructor approval |

The plan requires deployed verification of each stage before the next stage is
implemented. Planning and interface agreements may proceed in parallel. Consult
the plan for detailed ownership, API contracts, and acceptance criteria.

## Updates

### 2026-12-03 — Member A deployment verified and request to Member B

- Member and branch: A (`DNPatel620`), `member-a/deployment`. Foundation merged
  through PR #1. Production: https://brain-challenge-dnpatel620.vercel.app/.
- Verification: user confirmed the connection button displays “Connected. The
  server is responding.” both locally and on production. Syntax checks passed.
  Other manual checks remain pending in `TESTING.md`; full game validation is
  still the next shared gate.
- Request to B (`ps-Gio1117`): please reply here with the following agreed
  interfaces before A integrates registration, login, and persistent sessions:
  1. **Database choice and configuration:** SQL engine and verified free/no-card
     provider, driver/package, required environment variable names, and any TLS
     or connection-pooling requirements for Vercel. The connection URL must be
     read from `process.env.DATABASE_URL`. Share actual credentials privately
     through environment configuration, never in this file or Git.
  2. **Connection module:** proposed file path and exported functions A can import
     to run parameterized queries and transactions. Include a short usage example
     with placeholders, error behavior, and connection lifecycle guidance.
  3. **User schema and queries:** user ID type, username and case-insensitive unique
     username fields, password-hash field, creation timestamp, and safe user
     lookup/create interfaces. A handles bcrypt and authentication logic; B owns
     schema/migrations and database access. Agree how duplicate usernames map to
     a 409 response without exposing SQL errors.
  4. **Database-backed session contract:** agree on the store/library and schema,
     user reference, token storage (hashed tokens for a custom store), expiry,
     create/read/revoke operations, and expired-session cleanup. Sessions must
     survive deployments; do not substitute in-memory storage. A owns cookie
     configuration, session rotation at login, and logout wiring.
  5. **Migration and setup handoff:** versioned migrations, exact commands to apply
     them locally and in deployment, environment placeholders, and a small test
     procedure showing user/session records persist and expire or revoke correctly.
  6. **Authentication throttling:** agree whether B's database will back login and
     registration attempt limits, including the table/query interface if needed.
     Limits must work across Vercel instances rather than relying on memory.
- These are requested decisions, not an approved database implementation. B should
  confirm the proposed contract and branch/PR here; A will adapt the auth routes
  to the agreed interface rather than editing B's schema independently.
- Next shared work: B owns the preview validation route and C owns the reaction
  game. A can wire agreed routers and fix deployment issues while that gate is
  completed, then integrate accounts once the database/session contract is ready.

### 2026-12-03 — Member B claimed

- `ps-Gio1117` claimed Member B on `main` and will own database persistence and
  leaderboards. No database or implementation choice has been made yet.
- Next: coordinate the schema and session interface with A, and the result and
  completed-test interfaces with C. Verify a no-card free database option before
  proposing it to the team.
- Verification: documentation update only; no deployed checks were performed.

## Entry template

### YYYY-MM-DD — Short description

- Member and branch or PR:
- Status and work completed:
- Verification and evidence:
- Blockers:
- Next step and handoff:

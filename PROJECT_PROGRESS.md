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
| A | `DNPatel620` | Express and deployment foundation; hand off a verified deployed health route | Foundation prepared; runtime checks and Vercel connection were recorded as pending |
| B | `ps-Gio1117` | Choose a free SQL database; propose schema, migrations, and connection and query interfaces for A and C | Planned; database choice and deployed foundation pending |
| C | Unclaimed | Define reaction-game screen flow and states; share completed-test payload with B | Planned; statistics requires instructor approval |

The plan requires deployed verification of each stage before the next stage is
implemented. Planning and interface agreements may proceed in parallel. Consult
the plan for detailed ownership, API contracts, and acceptance criteria.

## Updates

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

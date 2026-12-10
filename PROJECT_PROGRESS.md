# Team project progress

All members can use this log to share progress, blockers, and handoffs. Add a
dated entry when claiming work, starting or finishing a task, or discovering a
blocker. Include the branch or PR and evidence for any verification. Keep the
team status table in [PROJECT_PLAN.md](PROJECT_PLAN.md) current as well; record
actual deployed test steps and results in [TESTING.md](TESTING.md). Never put
passwords, database URLs, or other secrets here.

For each future task, record the project-plan work actually completed, its
evidence, outstanding work, and handoffs here. Do not mark planned work complete.

## Current snapshot

| Member | Owner | Work and next handoff | Status / blocker |
| --- | --- | --- | --- |
| A | `DNPatel620` | Express and deployment foundation; hand off deployment and database requirements | A's `member-a/deployment` branch reports local and production connection messages verified; other manual checks pending |
| B | `ps-Gio1117` | Preview validation and database/session planning on `member-b/leaderboards` | In progress: router prepared; local HTTP and deployed integration checks pending |
| C | Claimed on `member-c/game` (name and handle pending) | Practice game and completed-test payload ready for B's review on C's branch | Branch reports logic checks passed; real API integration, deployed checks and statistics approval pending |

The plan requires deployed verification of each stage before the next stage is
implemented. Planning and interface agreements may proceed in parallel. Consult
the plan for detailed ownership, API contracts, and acceptance criteria.

## Member B dependencies and handoffs

These are requests and proposed contracts for team agreement, not completed work.

### From Member A

- Confirm account and session data needs, including user ID and username fields,
  session creation, lookup, expiry, rotation and revocation, and the interface
  authentication middleware needs. Agree how duplicate usernames are reported.
- Agree on the database provider, driver, connection lifecycle and session store,
  including Vercel compatibility and a shared authentication-throttling approach.
  B will propose the schema, parameterized query and transaction interface, and
  migration instructions; A owns authentication and shared dependencies.
- Mount B's agreed routers in `server.js`, arrange any shared dependency changes,
  and help diagnose deployment issues. Provide the deployed URL and test evidence
  for the foundation and subsequent route gates.
- A's `origin/member-a/deployment` progress log contains a detailed request to B
  covering database configuration, user and session queries, migrations and
  throttling. Those decisions remain open until the team agrees on them.

### From Member C

- Agree on the completed-test object: `game`, `mode`, five `trialsMs` values and
  `falseStarts`, with a `submissionId` UUID for signed-in saves. Confirm when C
  generates and reuses the ID for retries, and how errors and save status appear.
- Connect the practice game to B's preview route and display its response and
  validation errors. Coordinate phone and laptop checks for the deployed game.
- Agree on the result-history query and data needed by the progress screen,
  including pagination and game/mode separation. Statistics work for credit
  remains subject to instructor approval.
- Coordinate the leaderboard's navigation and shared layout; C owns shared
  styles, while B owns the leaderboard's separate screen styles.

B will provide A the database and session proposal and C the agreed preview,
save and history interfaces. Freeze contracts together before implementation.

## Updates

### 2026-12-10 — Health response and preview router

- Member/branch: B (`ps-Gio1117`), `member-b/leaderboards`. Fetched origin;
  no newer teammate or main commits were reported.
- Member B's browser screenshot shows the production `/api/health` body
  `{"status":"ok"}`. The status code was not visible. Recorded the observed
  body in `TESTING.md`; other deployed cases remain pending.
- Prepared `routes/results.js` with five-trial validation, median calculation,
  JSON content-type handling and the proposed preview response. No shared server
  or dependencies were modified: A owns router mounting. Database and session
  choices remain proposals, and the route does not save results.
- Verification: 14 isolated assertions passed using a stubbed Express router in
  the available JavaScript runtime, covering the example median, invalid inputs,
  unchanged trial order, content type and handler responses. Node/npm were not
  found on the shell PATH; no real Express HTTP or body-parser tests were run.
- Next handoff: A mount the exported `router` at `/api` before the API 404;
  C review the integer payload and connect the game. Test valid, malformed,
  empty, oversized and wrong-content-type requests, then verify the integrated
  deployed game on phone and laptop before implementing persistence.

### 2026-12-10 — Member B interface proposal

- Member/branch: B (`ps-Gio1117`), `member-b/leaderboards`. Fetched GitHub;
  main and teammate branches had no newer commits than the previously reviewed
  `96d29f0`, `6f0b058` and `c614d98`, respectively.
- Completed `MEMBER_B_PROPOSAL.md`: proposed preview integer validation and
  median response matching C's game, a no-card Neon PostgreSQL candidate, data
  model and connection/session handoff for A, and result interfaces for C.
  Provider and interfaces remain proposals, not team agreements or code.
- Evidence: Neon's cited page says its free plan needs no card and supports
  connection pooling. No account or database was created. A's branch reports a
  successful production connection message, but its direct health test remains
  pending. Attempts to open the deployed health route through the web tool and
  PowerShell failed to connect, so this session did not verify the deployment.
- Blocker: the plan requires the deployed foundation gate before implementing
  the server route. Ask A for the actual `/api/health` result and deployment
  evidence; obtain browser console errors and Vercel logs if it fails. A and C
  should review the proposal. No route, database or leaderboard was implemented
  or tested in this task.
- Next: after the gate, build B's preview validation and request A's router mount;
  integrate with C, verify deployed valid/invalid cases, then advance to storage.

### 2026-12-07 — Member B branch created

- Member/branch: B (`ps-Gio1117`), `member-b/leaderboards`, created from
  `main` after fetching GitHub and confirming it matched `origin/main`.
- Completed: recorded the branch, current Member B tasks, and teammates' reported
  handoffs in this log and `PROJECT_PLAN.md`. A's deployment report is on
  `origin/member-a/deployment` (`6f0b058`); C's game and reported checks are on
  `origin/member-c/game` (`c614d98`). Their branches were not merged here.
- Next: agree preview payload and error handling with C, implement B's preview
  validation at the appropriate gate, and propose a verified free SQL provider,
  schema, connection and persistent-session interface to A.
- Blockers: database choice and interface agreements remain pending; the practice
  game and preview route require integration and deployed verification. Statistics
  requires instructor approval. No application work was completed in this task.
- Verification: checked branch and Git synchronization and reviewed documentation;
  no application or deployed tests were run.

### 2026-12-03 — Member B handoffs and repository update

- Member and branch: B (`ps-Gio1117`), `main`. Fetched `origin`; local `main`
  matched `origin/main` at `e409cad` before this documentation update. The fetch
  also found newer work on `origin/member-a/deployment`; it was inspected, not
  merged into `main` by this task.
- Completed: recorded the specific information and coordination B needs from A
  and C above, and the corresponding handoffs B owes them. Added an instruction
  to record future completed plan work and evidence in this log.
- Earlier completed plan work: claimed B in the plan and README, created this
  shared log, and recorded the initial claim and next handoffs in commit `e409cad`.
  Corrected the README to reflect that A's foundation had been merged.
- Evidence from A's separate branch: A reports the local and production
  connection messages were verified on December 3; its test log leaves direct
  health-route and other manual checks pending. This task did not independently
  run or verify those checks.
- Blockers and next steps: C remains unclaimed; database choice, schema and API
  agreements are pending. Review A's detailed request, propose the database and
  session contract, and agree the completed-test contract with C. No database,
  preview route, or leaderboard implementation was completed in these tasks.
- Verification: documentation reviewed and Git synchronization checked; no
  application or deployed tests were run for this update.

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

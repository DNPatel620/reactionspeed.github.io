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
| C | Current collaborator (preferred name and GitHub handle pending) | Reaction practice game and shared layout implemented on `member-c/game`; preview payload ready for B's review | Ready for review; logic checks passed; browser/deployed checks and statistics approval pending |

The plan requires deployed verification of each stage before the next stage is
implemented. Planning and interface agreements may proceed in parallel. Consult
the plan for detailed ownership, API contracts, and acceptance criteria.

## Updates

### 2026-12-03 — Member C claimed and design completed

- **Claim:** the current user explicitly claimed **Member C**: reaction game,
  shared interface, and statistics/progress tracking pending instructor approval.
  Preferred name and GitHub handle have not been supplied. Branch: `member-c/game`.
- Read `AGENTS.md`, team status/handoffs, ownership, schedule and API sections of
  `PROJECT_PLAN.md`, and A's deployment branch documentation before starting.
- Completed the Dec 3–4 C design deliverable in `docs/SEGMENT_C.md`: screen flow,
  game states, shared layout, keyboard/mobile behavior, completed-test payload,
  proposed progress data shapes and handoffs. Updated the C claim in the plan
  and instructions.
- Defined ready, waiting, signal, false-start, rejected, trial-result, cancelled
  and complete states; random 2–5 second waits; five valid trials; 100–2000 ms
  range; median scoring; and no incomplete submissions.
- Defined `getCompletedTest()` and preview fields `game`, `mode`, `trialsMs` and
  `falseStarts`. History/recent response shapes remain proposals for B's review.
- Verification: documentation diff reviewed. Committed and pushed as `8cc48b1`.
- Handoff: A provides deployment evidence, B confirms interfaces, and the team
  obtains instructor approval before statistics implementation.

### 2026-12-03 — Member C practice game implemented

- Member/branch: C, `member-c/game`; committed and pushed as `2dc0a21`. The user
  explicitly authorized building before the deployment gate; deployed checks
  remain required for release.
- Implemented the practice-game portion of C's planned application work in
  `public/index.html`, `public/css/styles.css` and `public/js/game.js`.
- Added responsive guest practice, shared header/styles, rules, large play area,
  five trial times, false-start counter, median and restart. Added explicit
  WAIT/GO/result text, skip link, focus styles, status announcements and pointer,
  touch, Space and Enter activation paths.
- Implemented monotonic timing, random waits, repeated/mixed-input prevention,
  early-click retries, range rejection, hidden-tab cancellation, timer cleanup
  and stale-callback protection. Incomplete tests do not produce completed payloads.
- Exported the completed-test object and connected POST `/api/tests/preview`.
  Shows actual response/error, retains local results on failure, offers retry,
  times out stalled requests and ignores responses after restart. No fake save,
  account, database persistence or statistics feature was implemented.
- Added `tests/game.test.cjs`. Deterministic checks passed via Node REPL for
  scoring/payload, copied-array isolation, false starts, range rejection,
  cancellation, repeated/mixed input, API failure and stale responses. These use
  simulated DOM/timing and mocked API responses, not the real deployed API.
- A temporary static server returned HTTP 200 for `/`, `/css/styles.css` and
  `/js/game.js`; it was stopped afterward. Diff checks passed. Browser preview
  was blocked by unavailable browser access host; no visual, phone, laptop or
  deployed checks are claimed.
- Updated the C handoff and added 16 pending manual cases in
  `docs/SEGMENT_C_TESTING.md`. Work is ready for review, not release-verified.
- Handoff: B supplies preview validation and confirms integer timings. A supplies
  deployed checks. Progress UI/route, saved history, full navigation and statistics
  remain pending their dependencies and instructor approval.

### 2026-12-03 — GitHub synchronization and ongoing progress logging

- Member/branch: C, `member-c/game`.
- Fetched GitHub and integrated `origin/main` through `e409cad`, including A's
  Express foundation, README, testing file and B's `ps-Gio1117` claim and original
  progress entry. Preserved C's game files and published history.
- Resolved the project-plan ownership/status conflict by preserving A's latest
  status and both B's and C's claims. Updated README to describe the game at `/`
  and the separate deployment check page.
- Backfilled all completed C plan work above, updated this snapshot, and added
  a standing `AGENTS.md` instruction to record every completed plan task here
  from now on, with files, actual checks, blockers and next handoffs.
- Updated C's handoff to reflect the integrated foundation. No server or package
  changes were made by C in this task.
- Verification: conflict/diff checks and the existing deterministic game checks
  passed after synchronization. No deployed test evidence was added.
- Next: review this branch, verify the integrated app and B's preview route on
  the deployed URL, and record actual manual outcomes in `TESTING.md`.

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

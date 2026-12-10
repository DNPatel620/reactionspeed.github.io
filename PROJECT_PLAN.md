# Brain challenge project specification and build plan

Build a responsive website where people play short brain challenges, save results,
track improvement, and compare scores. Ship a complete reaction speed game first.
Three members each own an advanced feature and the interface and server work
needed to demonstrate it. Working name: Brain Challenge.

Segment A is claimed by the repository owner (`DNPatel620`); add the member's
preferred name when supplied. Segment B is claimed by `ps-Gio1117`; C is claimed
on `member-c/game`, with name and GitHub handle pending. The supplied
assignment requires three advanced features for three members.
User accounts and database are explicitly listed; ask the instructor to approve
statistics and progress tracking as the third feature before building it for credit.

## Team status and handoffs

Update this section when claiming work, starting a task, reaching a handoff, or
encountering a blocker. Commit and push the update so teammates can read it on
GitHub. Use pull requests for review and GitHub issue or PR comments for discussion;
copy final interface decisions here. Notes are visible in GitHub but do not send a
direct message to teammates.

| Segment | Claimed by | Current task | Status | Next handoff |
| --- | --- | --- | --- | --- |
| A | Repository owner `DNPatel620` (name pending) | Aim Trainer deployed; new center-target start flow on member-a/deployment | Previous deployed round confirmed; updated start flow passes 22 Node tests plus game suite, browser/deployment check pending | Review/deploy start-flow change; finish reaction gate; B acknowledge data/session contract before accounts |
| B | `ps-Gio1117` | Preview router and database/session proposal supplied on member-b/leaderboards | Router integrated locally; persistence pending deployed gate and contract | Confirm A's requested query/session signatures; own migrations and data modules |
| C | Claimed on `member-c/game`; name/handle pending | Game integrated with real preview route on A branch | Local logic/HTTP checks pass; browser/deployed checks pending | Review integration; verify phone/laptop/keyboard; obtain statistics approval |

### Coordination rules

On December 10, the repository owner explicitly requested starting the Aim Trainer
extension now, ahead of the original extension gate. A owns this addition on
`member-a/deployment`: separate Aim Trainer files and a navigation link only.
It is guest practice with separate scoring; account/database milestones remain
outstanding. C retains ownership of the original reaction game and shared styles.

Production URL: https://brain-challenge-dnpatel620.vercel.app/. Deployment and
front-end-to-server connection are verified by the user. Node.js 22.23.5 and npm
10.9.9 are now available. Gameplay and preview validation are implemented together
on A's branch as of Dec 10; database and accounts remain unimplemented.
Next gate: B's preview route integrated with C's practice game, including invalid
input behavior on the deployed site. A handles server wiring and deployment fixes
while agreeing on the database/session interface with B.

- Claim a segment or task here before editing its files. Do not start another
  member's segment without agreeing on a handoff.
- A owns shared server and dependency changes. B owns database schema changes.
  C owns shared layout changes. Request cross-owner changes in a PR or issue.
- A needs B to provide the database choice, connection module, user fields,
  session persistence interface, and migration instructions before account routes
  can be integrated. Use the API and data sections below as the starting contract.
- B and C may plan and agree interfaces while A prepares deployment. Follow the
  deployed verification gates before implementing later stages.
- Record status as planned, in progress, blocked, ready for review, or verified.
  Include the relevant branch or PR and actual verification evidence. Never mark
  a feature complete solely because files were pushed.
- Record shared progress and handoffs in [PROJECT_PROGRESS.md](PROJECT_PROGRESS.md).
  Keep this status table current; record deployed test evidence in `TESTING.md`.

## Users and main flow

Intended users are students and friends who want a quick challenge and a record of
their improvement. Their alternative is playing standalone reaction timers without
this project's shared history, leaderboard, and planned game rotation.

1. Open the site, read the rules, and choose practice or sign in.
2. Complete five reaction trials, waiting for the visual signal each time.
3. See the median result, individual trial times, and false starts.
4. If signed in, save the test and view personal history and progress.
5. View daily and weekly leaderboards, then play again.

Guest practice is available without an account. Guests see their current result;
only signed-in tests are persisted. Explain this before play.

## Scope and acceptance criteria

| Stage | Included behavior | Completion condition |
| --- | --- | --- |
| Assignment minimum | Responsive reaction game, Express result validation, visible server response and errors, public Vercel deployment | A user can play and submit a practice test on phone and laptop at the deployed URL |
| Team release | Accounts, database, saved test history, approved statistics, daily and weekly leaderboards | Three members can each demonstrate their feature and its invalid-input behavior |
| First extension | Aim trainer with its own score rules and leaderboard | Core release passes manual checks before extension starts |
| Later extensions | Daily rotation, puzzle pieces, maze, mining game, 1v1 contests | Outside the initial delivery commitment |

Do not promise seven different games for the first release. A daily rotation is a
later scheduling layer over games that already work. Keep scores for different
games and modes separate. Defer real-time 1v1 networking until after submission.

## Reaction game rules

- A test contains five valid trials in normal mode. The instructions explain that
  lower times are better and that clicking early invalidates the trial.
- Each trial moves through ready, random wait, signal, and result states. Wait a
  random 2 to 5 seconds. Clicking during the wait records a false start and retries
  that trial; it does not count as a fast result.
- Measure elapsed time with the browser's monotonic timer. Use pointer input or
  Space consistently; ignore repeated key events and avoid counting one action
  twice. Do not require sound or color alone to recognize the signal.
- Cancel an active trial when the tab loses visibility. Clear timers when restarting
  or leaving the game. Never save an incomplete test as a completed score.
- Show five times, false-start count, and median rounded to milliseconds. A complete
  test is one history record containing its five trials.
- Proposed accepted range is 100 to 2000 milliseconds per valid trial. Explain
  rejected out-of-range trials and retry them. These are game rules, not medical
  judgments or proof against cheating.
- Normal mode is the release target. An optional distraction mode can use misleading
  cues after the core is complete; store its mode separately and never mix rankings.

## Screens

| Screen | Main content and states | Owner |
| --- | --- | --- |
| Play | Rules, practice or sign-in choice, large play area, trial progress, result, save status, retry | C |
| Account | Register, sign in, sign out, validation and session-expired messages | A |
| Leaderboard | Daily or weekly selector, top ten, UTC period label, empty and error states | B |
| My progress | Last 20 tests, personal best, mean and median test score, recent trend, empty state | C |

Use one shared header and mobile layout. Member C owns shared styles; A and B add
their screen styles in separate files. Keyboard focus, readable text, loading
states, and useful server errors are part of each screen's completion criteria.

```text
Brain Challenge           Play | Rankings | My progress | Account
Reaction speed            Trial 2 of 5
Wait for GO. Click or press Space only when it appears.
+------------------------------------------------------------+
|                       WAIT / GO                            |
+------------------------------------------------------------+
Last trial: 248 ms        False starts: 1
Result: median 252 ms     [Save result] [Play again]
```

## Ownership for three members

| Member | Advanced feature | End-to-end responsibility | Main files |
| --- | --- | --- | --- |
| A | User accounts | Registration and login UI, bcrypt hashing, database-backed sessions, authentication middleware, logout, deployment wiring | `server.js`, `routes/auth.js`, `middleware/auth.js`, `public/account.html`, `public/js/account.js`, `public/css/account.css`, `vercel.json` |
| B | Database | Schema and migrations, result validation and saving, history queries, daily and weekly leaderboard route and screen | `db/`, `routes/results.js`, `routes/leaderboard.js`, `public/leaderboard.html`, `public/js/leaderboard.js`, `public/css/leaderboard.css` |
| C | Statistics pending approval | Reaction game and shared interface, progress calculations and route, history and trend screen, accessible input and mobile layout | `public/index.html`, `public/js/game.js`, `public/js/progress.js`, `public/progress.html`, `public/css/styles.css`, `routes/stats.js` |

Each person writes code, performs deployed manual tests, reviews another person's
work, speaks in the demo, and writes their own report. Documentation is shared
work rather than one person's whole assignment. A reviews B, B reviews C, and C
reviews A. Everyone must understand the full browser-to-server request flow.

B owns all schema changes, including tables required by A. A defines account and
session needs with B before coding authentication. A owns shared server wiring and
package changes; teammates request additions rather than editing the same lines.
C exports a stable completed-test object so B can wire saving without changing the
game engine. B exposes result queries that C can reuse for statistics.

## API contract

All routes use JSON except static pages. Mutation routes require JSON content type;
set an 8 KB body limit, reject unknown fields, and return readable errors such as
`{"error":{"code":"INVALID_INPUT","message":"Complete five valid trials."}}`.
Return 400 for malformed or invalid input, 401 for missing authentication, 409 for
duplicate usernames, 413 for oversized input, 415 for unsupported content type,
and 500 with a generic message for unexpected failures. Never expose SQL or secrets.

| Method and route | Receives | Returns | Owner |
| --- | --- | --- | --- |
| GET `/api/health` | No body | 200 `{status:"ok"}` | A |
| POST `/api/tests/preview` | `{game:"reaction",mode:"normal",trialsMs:[240,260,250,270,245],falseStarts:1}` | 200 `{scoreMs:250,trialCount:5}` without persistence | B |
| POST `/api/auth/register` | `{username,password}` | 201 `{user:{id,username}}` and session cookie | A |
| POST `/api/auth/login` | `{username,password}` | 200 `{user:{id,username}}` and session cookie | A |
| POST `/api/auth/logout` | Empty JSON object with valid session | 200 `{ok:true}`, revoked session and cleared cookie | A |
| GET `/api/auth/me` | Session cookie | 200 `{user:{id,username}}` or 401 | A |
| POST `/api/results` | Preview payload plus `submissionId` UUID; session cookie | 201 `{result:{id,scoreMs,createdAt}}`; identical retry returns existing result with 200 | B |
| GET `/api/results/me?limit=20&before=ID` | Session, limit 1 to 50, optional history cursor | 200 `{results:[],nextCursor:null}` | B |
| GET `/api/leaderboard?period=daily&game=reaction&mode=normal` | Period `daily` or `weekly`, supported game and mode | 200 `{periodStart,periodEnd,entries:[]}` | B |
| GET `/api/stats/me?game=reaction&mode=normal` | Session and supported game and mode | 200 `{testCount,bestMs,meanMs,medianMs,recent:[]}` | C |

Freeze these interfaces together before parallel implementation. Examples describe
field shapes; actual responses must be valid JSON. Validate query parameters as
well as request bodies. Preview and save must use the same validation and scoring
function. Save derives the user from the session and score and timestamp on the
server; never accept a client-supplied user ID, final score, or completion date.

Validate usernames as 3 to 20 ASCII letters, digits, or underscores, with uniqueness
ignoring case. Propose passwords of 12 or more characters with a 72-byte UTF-8
maximum to fit bcrypt; do not trim passwords or log credentials. Use generic login
failure messages, database-backed sessions, secure HttpOnly SameSite cookies in
production, session expiry and rotation at login, and same-origin checks on
mutations. Add throttling for authentication routes with a storage mechanism that
works across deployments. Confirm free-tier support before choosing its provider.

## Data and scoring

Use a hosted SQL database on a verified free plan, chosen during deployment setup.
Read its URL from `process.env.DATABASE_URL`. Use parameterized SQL and versioned
migrations. Do not rely on server memory or local files for persistent results.

| Table | Essential fields and constraints |
| --- | --- |
| users | ID, username, normalized unique username, password hash, creation timestamp |
| sessions | Session token hash, user ID, expiry timestamp; follow the chosen database session store's schema |
| tests | ID, user ID, submission ID, game, mode, server completion timestamp, median score, false-start count; unique user plus submission ID |
| trials | Test ID, trial index 1 to 5, milliseconds; unique test plus trial index |

Insert a test and its trials in one transaction. Prevent duplicate saves with the
submission ID; reject reuse with a different payload. Index tests by user and time
and by game, mode, and completion time. Record every completed signed-in test;
individual false starts are summarized by count rather than persisted as full tests.

Rank each user's best completed test in the period, lowest median first. Break ties
by earlier completion time, then result ID. Daily periods begin at 00:00 UTC; weekly
periods begin Monday at 00:00 UTC. Use start-inclusive, end-exclusive boundaries.
The previous period's top entry is its winner; compute from stored results without
requiring a scheduled job. No prizes or claim of verified competition fairness.

Personal statistics use completed tests for one game and mode: count, best score,
mean of test scores, median of test scores, and the last ten chronological test
scores for a simple trend chart with a text equivalent. Empty statistics return
zero count and null aggregate values. History starts with the most recent 20 tests
and loads older records using a cursor. Users may view only their own history.

Browser timings vary by device and can be forged. Input validation catches malformed
scores but cannot make client timing cheat-proof. Label leaderboards as casual;
keep real-money contests and strong anti-cheat outside this project's scope.

## Build schedule and integration gates

Target submission from the supplied assignment: December 21, 2026, at 11:59 PM
America/New_York. Aim to freeze features by December 16 and finish submission
materials by December 20. Verify the deadline against Canvas.

| Dates | A | B | C | Gate before moving forward |
| --- | --- | --- | --- | --- |
| Dec 3 to 4 | Set up Express entry point, Vercel project, collaborators and environment configuration | Define SQL schema, preview validation and API examples | Define screen flow, game states and shared layout | All three review scope and API; obtain third-feature approval; deployed static page and health route work |
| Dec 5 to 6 | Wire server errors and static routes; own deployment fixes | Implement preview route and invalid-input handling | Connect minimal reaction game to preview route | Deployed practice game displays real response and rejected input on phone and laptop |
| Dec 7 to 10 | Implement account UI, login and database sessions | Apply migrations, persistence, history and leaderboard API and UI | Refine game input and result screen; implement approved stats route and progress UI | Each member demonstrates their advanced feature; interfaces integrate using a real test account |
| Dec 11 to 13 | Verify session expiry, logout and account errors | Verify duplicate saves, period boundaries and history isolation | Verify score math, progress states, keyboard input and mobile layouts | A signed-in user plays, saves, sees history and stats, and appears on the leaderboard on deployed site |
| Dec 14 to 16 | Review B; fix account and deployment issues | Review C; fix persistence and rankings issues | Review A; fix UI and statistics issues | Required manual tests pass; freeze scope; add aim trainer only if core and documentation are complete |
| Dec 17 to 20 | Draft own report and demo section | Draft own report and demo section | Draft own report and demo section | Record one narrated demo with all members; verify links, screenshots, README and test evidence |
| Dec 21 | Submit own report | Submit own report | Submit own report | Each report includes repository, deployed app and unlisted demo links |

Planning and interface agreements can proceed together. Verify deployment first,
then the server route, then application features, then advanced features. A gate
is a deployed manual check, not merely code being merged. If a gate slips, remove
extensions before reducing testing or skipping one member's advanced feature.

## Git workflow

Keep `main` usable. Each member works on a short-lived branch such as
`member-a/accounts`, `member-b/results`, or `member-c/game`. Commit and push each
completed task to that branch so partners can inspect it. Open small pull requests,
get another member's review, then merge once checks and relevant manual tests pass.
Update branches from `origin/main` before starting another task. Never force-push
shared branches. Agree on API or schema changes before changing consumers.

A owns production deployment settings. Verify that pushes merged to `main` trigger
the production Vercel deployment; use branch previews if available on the chosen
free setup. Never commit `.env` or credentials; keep only placeholder variable
names in `.env.example`. Document setup commands when they actually exist.

## Manual verification and submission evidence

Create `TESTING.md` during implementation with IDs, owner, deployed URL, date,
steps, expected result, and actual result. Leave unexecuted results marked pending.
At minimum execute these cases; add cases for every new route, input, and screen.

| Cases | Coverage | Owner |
| --- | --- | --- |
| T01 to T04 | Health response; valid preview median; empty and malformed JSON; oversized body and wrong content type | A and B |
| T05 to T08 | Normal five-trial play; early click; keyboard and repeat input; tab switch and restart | C |
| T09 to T12 | Valid registration; invalid and duplicate usernames or passwords; correct and wrong login; logout and expired session | A |
| T13 to T16 | Valid save; invalid trials or mode; duplicate submission; unauthenticated save and access to another user's history | B |
| T17 to T20 | Daily and weekly boundaries and tie order; invalid query; pagination; persistence after a deployment | B |
| T21 to T23 | Known statistics fixture; empty history; failed fetch and retry without duplicate save | C |
| T24 to T27 | Play, account, leaderboard, and progress screens at phone width and laptop width | Screen owners |

For scoring, a five-trial fixture `[240,260,250,270,245]` must produce a 250 ms
median. For statistics, test scores `[200,250,300]` must produce count 3, best 200,
mean 250 and median 250. Include an even-count median case. For ranking, use seeded
test data around midnight UTC and Monday UTC and remove fixtures from public data.

Each member records three useful Codex prompts, one actual Codex error and its fix,
their own contributions, and screenshots. The shared demo must show the deployed
URL, main flow, a network request and response, rejected input, all three advanced
features, and a code explanation. Individual reports must use each person's own
text; shared screenshots and diagrams are allowed.

## Decisions before implementation

1. Replace Member A, B, and C with names and agree on the ownership table.
2. Ask the instructor to approve statistics and progress tracking as feature three;
   if declined, agree on an approved replacement before implementing that work.
3. Choose the app name, verify a no-card database option, and assign ownership of
   the Vercel project and database account. Add all teammates as repo collaborators.
4. Confirm the Canvas deadline and freeze the API contract as a team.

The main technical risk is integrating sessions and persistent data in deployment.
Prove the connection and session persistence early. If the database or auth work
slips, keep practice mode usable while repairing it and cut all extra games and
1v1. Guest-only play satisfies the basic flow but does not replace the required
advanced features for final submission.

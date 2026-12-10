# Segment C: game and interface handoff

## December 10 update (current status)

Merged B's published branch through `5fa4fea`; its preview router is present
unchanged. C reviewed and accepts the proposed integer preview contract. Tests
now exercise B's actual handler through simulated transport. They passed, including
boundary values, mismatch errors, page-navigation cancellation and interrupted
verification recovery. No real Express integration or browser checks are claimed.

The user confirmed instructor approval of statistics/progress tracking on
December 10. Earlier approval-pending references below describe the December 3
design stage; approval is no longer a blocker. Statistics implementation still
follows the deployed practice-game gate and B's authenticated query handoff.

Direct HTTP evidence on December 10: production health 200 with status ok;
valid preview POST 404 NOT_FOUND. A must mount B's exported `router` at `/api`
before the API 404 handler and deploy the combined game/route after review.
No `server.js`, package or schema changes were made by C. Browser tools report
unavailable access host, so phone/laptop checks remain pending in TESTING.md.

The game now offers retry on server score mismatch. Page exit cancels an active
trial and restores an interrupted verification as retryable when the cached page
returns, retaining earlier trial times and completed payloads.

Owner: current collaborator; preferred name and GitHub handle pending.
Branch: `member-c/game`. Prepared December 3, 2026.
Status: practice game implemented and ready for review. Deterministic logic checks
passed; browser and deployed checks remain pending. Statistics is not implemented.

## Implementation update

The user explicitly authorized building before the deployment gate on December 3.
Implemented `public/index.html`, `public/css/styles.css` and `public/js/game.js`.
The game exports `getCompletedTest()` and posts completed practice tests to the
agreed preview endpoint. It never pretends to save a result. Missing routes and
network failures leave the local result intact and offer verification retry.
Only Play navigation is shown until other screens exist.

Run deterministic checks with `node tests/game.test.cjs` (no dependencies).
They passed using the available Node REPL runtime: five-trial scoring and payload,
copy isolation, false starts, range rejection, hidden-tab cancellation, held keys,
mixed input, server failure and stale response after restart. Node/npm remain
unavailable on the shell PATH. These checks use a simulated DOM and timing clock;
they do not prove actual browser input, rendering or deployed API behavior.

A local static preview served the HTML, CSS and JavaScript with HTTP 200. Browser
preview could not open because the browser access host was unavailable. Phone,
laptop and deployed checks are pending in `docs/SEGMENT_C_TESTING.md`.

Integration update: A's Express foundation from `origin/main` through `e409cad`
is now merged into this branch; no new dependencies or server edits were required.
Use the root README startup instructions. Opening the HTML as a file will not resolve root-relative assets
or the API. B must provide POST `/api/tests/preview`; a static preview cannot verify
results. Keep A's README and TESTING.md and incorporate C's cases during review.

## Implementation gates

A's `member-a/deployment` branch contains the Express foundation and a separate
deployment check screen. Its README reports no deployed URL or verified checks.
The user authorized proceeding with game implementation before A supplies the
deployed URL and static page and `/api/health` evidence. Those checks remain
required for release. B must confirm the preview contract before integration.
Statistics implementation additionally needs instructor approval
and B's authenticated result query interface. These dependencies are pending,
not evidence of failed application tests.

## Screen flow and layout

The first implementation is practice mode: rules, five valid trials, completed
result, then the actual preview response or a clear server error. Explain before
play that guests cannot save history. Account and save controls become functional
only when A and B provide their routes; do not display a fake successful save.

Use a shared header with Play, Rankings, My progress and Account links as their
pages become available. Use a skip link and semantic header, nav and main elements.
The current page has `aria-current="page"`. Keep navigation wrapping on phones.

Play screen order:

1. Reaction speed heading, concise rules and guest-practice explanation.
2. Trial count and false-start count.
3. Large focusable play button with explicit WAIT, GO and result text.
4. Trial list and explanation of rejected or cancelled attempts.
5. Completed median, server verification status, retry and play-again controls.

Use a dark navy background, high-contrast light text, and a bright cyan GO state.
Text and shape changes accompany color. Body text is at least 1rem. The play area
fills the available content width with a minimum height of 16rem. At phone width,
controls and results stack; on laptops, trial details may sit beside the play area.
Avoid fixed widths, horizontal scrolling and animation during timed trials.
Preserve visible keyboard focus and provide at least 44px control targets.

Shared CSS belongs in `public/css/styles.css`. Proposed reusable classes are
`.site-header`, `.site-nav`, `.page`, `.panel`, `.button`, `.status` and `.skip-link`.
A and B should use page-specific classes in their own CSS and avoid broad global
overrides. C will supply the header markup with implementation; these names are
a proposal for review, not an already available stylesheet.

## Game state transitions

| State | Visible text and action | Transition |
| --- | --- | --- |
| Ready | Rules and Start trial | Explicit activation starts random wait |
| Waiting | WAIT; do not respond yet | After a random 2–5 seconds, show signal |
| Signal | GO; respond now | Pointer or Space records elapsed time |
| False start | Too early; trial does not count | Increment false starts; explicit retry starts the same trial |
| Rejected | Outside 100–2000 ms; trial does not count | Explain range; explicit retry starts the same trial |
| Trial result | Time in milliseconds | Explicit next action starts next trial |
| Cancelled | Trial paused because the tab was hidden | Clear timer; explicit retry resumes the same trial |
| Complete | Five trial times and rounded median | Send preview request; enable play again |

Record elapsed time with `performance.now()`. Keep timing values in milliseconds;
display rounded values. The 100–2000 range is inclusive; B must confirm whether
accepted payload values are rounded integers before the interface is frozen.
Proposed choice: validate the raw elapsed time, then store rounded integers.

Use one normalized activation path for the play area. Handle primary pointer input
and Space without counting the synthesized click twice. Ignore repeated keydown
events and unrelated keys; prevent Space scrolling only on the play control.
The action that starts a trial cannot also answer it. Require release before a new
activation. Screen-reader button activation must reach the same state handler.

On restart, page exit, or tab hiding, clear pending timers and invalidate their
callbacks with a generation counter. Preserve valid earlier trials on cancellation;
restart resets the entire test. Ignore activations in complete/request states.
Use polite live announcements for instructions and results, but never rely on
screen-reader announcement timing for accurate reactions.

## Completed-test contract for B

Proposed `public/js/game.js` export: `getCompletedTest()` returns `null` until five
valid trials exist, then a new object and copied array in this shape:

```json
{
  "game": "reaction",
  "mode": "normal",
  "trialsMs": [240, 260, 250, 270, 245],
  "falseStarts": 1
}
```

Do not include a user ID, client score, timestamp, submission ID or extra fields
in the preview payload. POST it as JSON to `/api/tests/preview`; the expected
response is `{"scoreMs":250,"trialCount":5}`. Label local and server scores clearly.
Check HTTP status and response shape; use `textContent` for server error messages.
On network failure, keep the completed test and offer Retry verification. Do not
turn a failure into a successful verification. Ignore stale responses after restart.

Later, saving adds one UUID `submissionId` per completed test and reuses it on
retries. Session cookies identify the user. A 401 offers sign-in without claiming
the test was saved. Keep verification and save status separate. B owns persistence;
C's game engine must not write database code.

## Progress interface proposal, pending approval

The progress page will have signed-out, loading, empty, loaded and retryable error
states. It will show count, personal best, mean and median, last 20 history records
and a trend of the last ten scores with an equivalent text list. Lower is better.
Do not compute all-time aggregates from one history page.

B and C need to agree on these currently unspecified response items before coding:

- History item proposal: `{id, scoreMs, createdAt, game, mode, falseStarts}`;
  opaque IDs and ISO UTC timestamps. Preserve the existing `{results,nextCursor}`
  wrapper; encode cursors with URLSearchParams.
- Statistics `recent` item proposal: `{id, scoreMs, createdAt}`, ordered oldest
  to newest. Aggregate over all completed tests for the selected game and mode.
- B provides an authenticated-user-scoped query module; C's stats route calls it
  instead of adding schema changes or duplicating database access decisions.

## Pending manual checks

These are planned cases, not executed results. Record deployed evidence in the
shared `TESTING.md` after the foundation is integrated; avoid replacing A's file.

| Case | Expected result |
| --- | --- |
| Five normal trials | Exactly five valid values, local and server median agree |
| Early click | False-start count increases; valid-trial count stays unchanged |
| Held Space and mixed pointer/keyboard | One activation cannot create two transitions |
| Hidden tab during wait or signal | Trial cancels; no stale timer adds a result |
| Restart during wait or request | Old timers/responses cannot change the new test |
| Out-of-range trial | Clear explanation; trial must be retried |
| Preview rejection or network failure | Clear error; completed test retained for retry |
| 375px phone and laptop | No horizontal overflow; usable controls and focus |
| Keyboard and assistive activation | Full practice flow works with explicit state text |

After approval, add known statistics fixtures, empty history, expired sessions,
history pagination and failed-save retry coverage from the main project plan.

## Next handoffs

- A: provide deployed foundation evidence; confirm static index integration and
  future stats router mount. No server or package changes made by C.
- B (`ps-Gio1117`, claimed on main): confirm integer timing rules and preview route,
  then review the proposed history/recent shapes and query module interface.
- Team: confirm statistics approval and record the decision in PROJECT_PLAN.md.
- C: manually verify browser and deployed behavior after foundation integration;
  request B's review. Implementation does not mean deployed verification is complete.

# Manual deployed testing

Deployment URL: https://brain-challenge-dnpatel620.vercel.app/
Test date: December 3, 2026 (America/New_York). Tester: repository owner, via
manual browser checks reported in chat.

The user confirmed the home page and connection message below. Direct inspection
of Network details and other checks remain pending. Expand this checklist using
the feature cases in `PROJECT_PLAN.md` as implementation proceeds.

Local evidence: user confirmed the same connection message at localhost; Node.js
22.23.5 and npm 10.9.9 are available. `npm.cmd run check` passed after installation.

## December 10 local integration checks

`npm.cmd run check` and `npm.cmd test` passed on the integrated A branch. The
latter ran C's deterministic game checks and 13 real local Express HTTP tests
in `tests/preview.test.cjs`: expected median, invalid fields/timings, empty body,
malformed JSON (400), oversized JSON (413), wrong/missing JSON type (415), game
assets, health and API 404. The temporary test server was closed automatically.
These automated local results do not count as manually executed deployed cases.

Member B's December 10 branch log reports a screenshot of production
`/api/health` showing `{"status":"ok"}`; the HTTP status was not visible.
This is teammate-reported evidence, not an independent check by A.

The integrated game/preview route has one successful deployed playthrough recorded
below; invalid-input and responsive checks remain pending. Use
[C's manual cases](docs/SEGMENT_C_TESTING.md) and exercise the valid fixture and
400/413/415 cases above against the deployed URL. Record actual outcomes before
calling the server-route/application gate complete.

## December 10 deployed game evidence

Tester: repository owner, screenshot supplied in chat. The address bar shows a
deployment-specific Vercel URL; this screenshot alone does not establish that the
stable production alias serves the same version. PR #2 is merged on main at
`08459d3`.

| ID | Item | Steps | Expected | Actual |
| --- | --- | --- | --- | --- |
| G01 | Completed game and preview response | Open deployed game and complete five valid trials | Local and server median agree across five trials | Passed in screenshot: times 1011, 224, 354, 291 and 262 ms; median 291 ms; visible server response confirms 291 ms across 5 trials |
| G02 | False-start display | Inspect counter after playthrough | Recorded false starts are visible | Screenshot shows count 1; triggering/retry behavior was not directly observed |
| G03 | Stable production address | Open https://brain-challenge-dnpatel620.vercel.app/ and check the game | Game works at the stable production URL | Passed by user report Dec 10: user checked this exact URL and confirmed it works there too; no new timing fixture or Network details supplied |
| G04 | Phone playthrough | Play five trials on a phone and inspect the median | Completed game displays a median | User reported 264 ms median on phone Dec 10; matching server score, exact device/viewport, layout and false-start retry not yet confirmed |
| G05 | Phone server validation on a new attempt | Complete another five-trial phone test and read the server response | Server displays a median and explains guest results are not saved | User reported Dec 10: “289 ms median across 5 trials. Practice results are not saved.” This is a separate attempt from G04; local median comparison, layout and false-start retry remain unconfirmed |
| G06 | Phone false starts and retry | Respond before GO, observe count, and retry | False starts are counted and retry is possible | Passed by user report Dec 10: game counts false starts and allows retry |
| G07 | Phone horizontal layout | Use game controls and check for sideways scrolling | Controls usable without horizontal scrolling | Passed by user report Dec 10: no sideways scrolling needed; exact phone/browser/viewport not supplied |

Follow-up to G04/G05: G06/G07 confirm false-start retry and horizontal layout.
The local/server score comparison for those specific attempts was not supplied.

Network response details, deployed invalid inputs and 375px phone layout remain
pending. Stable production address confirmed separately in G03. The screenshot is at browser zoom
70%; it is not evidence of a phone viewport test.

| ID | Item | Steps | Expected | Actual |
| --- | --- | --- | --- | --- |
| F01 | Home | Open deployed `/` | Setup page loads until game index exists | Passed: user opened production home and used its connection button |
| F02 | Setup page | Open `/deployment.html` | Setup content and connection button appear | Pending |
| F03 | Health route | Open `/api/health` | 200 JSON with status ok | Pending |
| F04 | Server connection | Click connection button; inspect Network | Health request and success message | Message passed: user reported “Connected. The server is responding.” Network inspection pending |
| F05 | Offline error | Disable network in browser tools and click check | Visible error and enabled retry button | Pending |
| F06 | Missing API | Open `/api/missing` | 404 JSON with NOT_FOUND | Pending |
| F07 | Missing page | Open `/missing.html` | 404 page response | Pending |
| F08 | Keyboard | Tab to button and press Enter | Visible focus and successful request | Pending |
| F09 | Phone layout | Open setup at 375px viewport width | Readable content, usable button, no horizontal scroll | Pending |
| F10 | Laptop layout | Open setup at 1366px viewport width | Readable layout and usable button | Pending |
| F11 | Repeat request | Click check after successful response | Another request succeeds without stale status | Pending |
| F12 | Redeployment | After merge, push a harmless reviewed update to main | New production deployment reflects commit | Pending |

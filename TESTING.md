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

The integrated game/preview route still needs Vercel preview verification. Use
[C's manual cases](docs/SEGMENT_C_TESTING.md) and exercise the valid fixture and
400/413/415 cases above against the deployed URL. Record actual outcomes before
calling the server-route/application gate complete.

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

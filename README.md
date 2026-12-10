# Brain Challenge

A three-person student project with short brain games, starting with reaction
speed. The planned release includes accounts, saved test results, leaderboards,
and personal statistics (third advanced feature pending instructor approval).

## Team and current work

- A: repository owner `DNPatel620` (name pending), accounts and deployment.
- B: `ps-Gio1117`, database and leaderboards.
- C: claimed on `member-c/game` (name/handle pending), game interface and statistics.

Read [PROJECT_PLAN.md](PROJECT_PLAN.md) for ownership, status, handoffs, and API
contracts. Segment A's foundation was merged in PR #1 and deployed to Vercel.
C's reaction game and B's preview validation route were merged in PR #2. The
user verified a complete deployed game and a matching server score, then phone
play, server response and false-start retry. Remaining checks are in TESTING.md.
The deployment check remains at `/deployment.html`.

The new Aim Trainer is at `/aim-trainer.html`, linked from the reaction page.
Press Start round in the play area, then hit the centered starter target to
begin the 30-second clock. The starter is unscored; preparation time and misses
before it do not affect results. Each subsequent hit moves the target, and shots outside it count as
misses. Results show hits, misses, accuracy and mean time to hit each target.
Leaving the page cancels the round; restart resets all scores. Mouse, touch and
keyboard practice are supported. Aim Trainer is local guest practice without a
server scoring/saving endpoint. Merged in PR #3 and live at
https://brain-challenge-dnpatel620.vercel.app/aim-trainer.html. The user confirmed
a completed deployed round; other manual checks remain pending in TESTING.md.
Run `npm start` and open `http://localhost:3000/aim-trainer.html` locally.

Record team updates in [PROJECT_PROGRESS.md](PROJECT_PROGRESS.md); deployed test
results belong in [TESTING.md](TESTING.md).

## Run locally

Install Node.js 22 with npm first. From this directory:

```sh
npm ci
npm run check
npm test
npm start
```

Open `http://localhost:3000` to play five trials and see server validation.
Use `/deployment.html` for the server connection button. Development
mode is `npm run dev`. `GET /api/health` should return `{"status":"ok"}`.
No environment variables or database are needed for this foundation. The server
uses `PORT` if supplied, otherwise 3000. Authentication is not implemented yet.
Node.js 22.23.5 and npm 10.9.9 are installed. The user verified the local connection
button, and `npm run check` passed. Use `npm.cmd` in PowerShell if `npm` encounters
script-policy restrictions. The lockfile records the installed dependencies.

## Deploy to Vercel

Deployed URL: https://brain-challenge-dnpatel620.vercel.app/

On December 3, 2026, the user verified that the production page displays
“Connected. The server is responding.” after clicking the connection button.
Other manual checks remain pending in `TESTING.md`.

1. Import `DNPatel620/reactionspeed.github.io` in Vercel using the free plan.
2. Keep the repository root as the project root and select or confirm Express
   detection. Keep framework defaults; do not set a static-only output directory.
3. Preview `member-a/deployment` to test the integrated game and preview API.
   The initial foundation
   was merged to `main` before the first production deployment.
4. Open `/deployment.html` and check the server connection; also open `/api/health`.
5. Record the URL and actual results in `TESTING.md`, then review and merge.
6. Confirm `main` is the production branch and that subsequent pushes redeploy.

This follows [Vercel's Express deployment documentation](https://vercel.com/docs/frameworks/backend/express):
root `server.js` exports the app and static files live in `public`. No custom
`vercel.json` is needed for this initial configuration. GitHub Pages alone cannot
run this Express server, even though the repository name ends in `github.io`.

## Handoff to teammates

A's response to B's database and session proposal is in
[docs/SEGMENT_A_HANDOFF.md](docs/SEGMENT_A_HANDOFF.md).

A owns `server.js` and package changes. Request router mounts from A before the
API 404 handler. B owns database migrations; A needs the agreed user and session
schema before integrating authentication. C owns `public/index.html` and shared
styles. The temporary `/` fallback automatically yields to C's index page when it
exists. A's setup page uses separate files to avoid shared styling conflicts.

Keep local environment files out of Git. Database integration must read
`process.env.DATABASE_URL`; never share credentials in plans or issue comments.

# Brain Challenge

A three-person student project with short brain games, starting with reaction
speed. The planned release includes accounts, saved test results, leaderboards,
and personal statistics (instructor approval confirmed by the Member C user on
December 10, 2026).

## Team and current work

- A: repository owner `DNPatel620` (name pending), accounts and deployment.
- B: `ps-Gio1117`, database and leaderboards.
- C: current collaborator (preferred name and GitHub handle pending), game interface
  and approved statistics/progress tracking.

Read [PROJECT_PLAN.md](PROJECT_PLAN.md) for ownership, status, handoffs, and API
contracts. Segment A's foundation was merged from `member-a/deployment`; its
deployment has not yet been verified. This branch includes C's reaction practice
game at `/`; the separate foundation check remains at `/deployment.html`.

Record team updates in [PROJECT_PROGRESS.md](PROJECT_PROGRESS.md); deployed test
results belong in [TESTING.md](TESTING.md).

## Run locally

Install Node.js 22 with npm first. From this directory:

```sh
npm install
npm run check
npm start
```

Open `http://localhost:3000` to play. Use the server connection button at
`http://localhost:3000/deployment.html` to check the foundation. Run C's logic
checks with `node tests/game.test.cjs`; browser/deployed checks remain pending.
B's preview router is now included in `routes/results.js` but not mounted in
`server.js` yet. Completed games show a local result and a verification error
until A integrates it. C's tests execute B's actual handler with simulated
transport; they do not test Express HTTP/body parsing. Development
mode is `npm run dev`. `GET /api/health` should return `{"status":"ok"}`.
No environment variables or database are needed for this foundation. The server
uses `PORT` if supplied, otherwise 3000. Authentication is not implemented yet.
Node.js/npm are unavailable in the current authoring environment, so installation
and runtime checks remain pending. Generate and commit `package-lock.json` after
the first successful install; use `npm ci` once that lockfile exists.

## Deploy to Vercel

Deployed URL: https://brain-challenge-dnpatel620.vercel.app/.
On December 10 C observed `/api/health` returning HTTP 200 with `{"status":"ok"}`;
POST `/api/tests/preview` returned HTTP 404. The combined game/route is not yet
deployed and verified. See `TESTING.md` for evidence and remaining checks.

1. Import `DNPatel620/reactionspeed.github.io` in Vercel using the free plan.
2. Keep the repository root as the project root and select or confirm Express
   detection. Keep framework defaults; do not set a static-only output directory.
3. Use `member-a/deployment` for a branch preview if available. Deployment must
   succeed and manual checks must pass before merging the foundation to `main`.
4. Open `/deployment.html` and check the server connection; also open `/api/health`.
5. Record the URL and actual results in `TESTING.md`, then review and merge.
6. Confirm `main` is the production branch and that subsequent pushes redeploy.

This follows [Vercel's Express deployment documentation](https://vercel.com/docs/frameworks/backend/express):
root `server.js` exports the app and static files live in `public`. No custom
`vercel.json` is needed for this initial configuration. GitHub Pages alone cannot
run this Express server, even though the repository name ends in `github.io`.

## Handoff to teammates

A owns `server.js` and package changes. Request router mounts from A before the
API 404 handler. B owns database migrations; A needs the agreed user and session
schema before integrating authentication. C owns `public/index.html` and shared
styles. The temporary `/` fallback automatically yields to C's index page when it
exists. A's setup page uses separate files to avoid shared styling conflicts.

Keep local environment files out of Git. Database integration must read
`process.env.DATABASE_URL`; never share credentials in plans or issue comments.

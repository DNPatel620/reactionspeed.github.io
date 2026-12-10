# Project proposal

Build a brain challenge website for three student collaborators. Users play short
games that test reaction speed, accuracy, and problem solving, sometimes using
distractions or confusing cues. Begin with a reaction speed game; later rotate
games by day of the week.

## Planned scope

- Minimum version: a responsive reaction speed game that sends results to an
  Express server route and displays the response or a clear validation error.
- Future games: aim trainer, puzzle pieces, an operation-style maze, and a mining
  screen game.
- Additional features, in priority order: daily and weekly winners, statistics
  and a log of every test played, then 1v1 contests and daily game rotations.
- Three members require three advanced features. Proposed ownership: Member A
  owns user accounts, Member B owns database persistence, and Member C owns
  statistics and progress tracking. Statistics requires instructor approval as
  the third advanced feature; do not assume approval or substitute extra games.
- Follow `PROJECT_PLAN.md` for scope, interfaces, ownership, milestones, and
  acceptance criteria. Segment A is claimed by the repository owner (`DNPatel620`);
  Segment B is claimed by `ps-Gio1117`; C is claimed on `member-c/game`, with
  preferred name and GitHub handle pending.
- Before starting work, read the team status and handoffs section in
  `PROJECT_PLAN.md`. Update the claim, branch, status, blockers, and handoffs at
  the end of each task. Respect the file ownership listed there.
  Record dated communication and handoff details in `PROJECT_PROGRESS.md`.
- Group member names and the deployment URL are still to be added.

## Required implementation rules

- The server entry point is `server.js` in the repository root. Static files are
  in `public`.
- The front end uses plain HTML, CSS, and JavaScript. No frameworks.
- Use Express for the server and Vercel for deployment. Use free plans only;
  never enter a credit card or add paid APIs or services.
- The front end must call at least one server route and display its response.
  Reject empty, oversized, and malformed input on the server and display clear
  errors in the front end.
- Keys, passwords, and database URLs are read from environment variables and
  never written in code. Never commit `.env` files or other secrets. Ensure
  `.gitignore` excludes local environment files before creating them.
- Read the database connection string from `process.env.DATABASE_URL`.
- All SQL queries are parameterized.
- Hash passwords with bcrypt. Store sessions in the database, not server memory.
- Do not add file uploads or collect sensitive personal data. Reference images
  by URL. Never use a real password when testing another group's application.
- Support phone and laptop screen sizes.
- Build in this order: deployment, server route, application features, advanced
  features. Verify each stage on the deployed site before starting the next.
- Verify behavior manually. Ask the user for browser console errors and Vercel
  logs when direct inspection of the deployed site is unavailable. Do not claim
  checks passed without evidence.
- Keep code understandable enough that every group member can explain it.
- Maintain `README.md` with the description, group members, deployed URL, and
  local setup instructions. Maintain `TESTING.md` with at least 12 manually
  executed deployed-site cases covering valid and invalid inputs, every server
  route, phone layouts, and each advanced feature. Record actual results only
  after execution.

## Git collaboration: automatic commit and push

- Each task that changes repository files ends with a commit and a push to
  GitHub so both collaborators can see the completed work. This is standing
  authorization: do not ask for confirmation for routine commits and pushes.
- Inspect the current branch, working tree, and remote before making changes.
  Preserve unrelated work and stage only files belonging to the task.
- Run appropriate available checks and review the staged diff for mistakes and
  secrets before committing. Use a descriptive commit message.
- Push the current working branch to `origin`; establish upstream tracking if
  needed. Do not switch branches or merge into `main` merely to publish changes.
- After every successful push, fetch `origin` and inspect new project progress
  and plan updates on the current upstream, `origin/main`, and active teammate
  branches. Safely integrate current-upstream/main changes into the working branch
  when clean; preserve all members' work. Read teammate branch communication and
  record relevant updates with their branch/commit and verification status, without
  automatically merging unfinished feature code. If integration needs another
  commit/push, repeat the fetch/review afterward. Report blockers or new handoffs;
  do not create empty commits or claim continuous background synchronization.
- Never force-push, discard a collaborator's work, or rewrite published history.
  If the remote has moved, integrate safely and rerun relevant checks. If a
  conflict cannot be resolved confidently, report it rather than overwriting it.
- If authentication, network access, permissions, or failed checks prevent
  completion, report the exact blocker and whether a local commit was created.
  Never claim a push succeeded without checking the command result.
- In the final response, briefly state what changed, verification performed,
  and the commit and push status. Read-only tasks need no empty commit.

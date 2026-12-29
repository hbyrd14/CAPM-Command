# CAPM COMMAND

A browser strategy game for studying for the Certified Associate in Project Management (CAPM) exam. You run live event projects, make budget, schedule and stakeholder decisions, and practice exam-style questions.

This is an independent study tool. It is not made or endorsed by PMI, and it does not guarantee a pass. All questions are original.

## Play it

Open https://hbyrd14.github.io/CAPM-Command/ in a browser. Every push to `main` is tested and then published there by `.github/workflows/pages.yml`.

## Run it

```bash
npm install
npm run dev           # local development
npm test              # content and engine tests
npm run build         # static site in dist/, ready for any static host
npm run build:single  # one self-contained HTML file in dist-single/
```

No API keys or server are needed.

## Structure

| Folder | What it holds |
|---|---|
| `src/content` | Exam outline, question bank and missions, as typed data |
| `src/engine` | Game rules as pure functions, with no React |
| `src/state` | React context, sessions in progress and navigation |
| `src/components` | Reusable interface parts |
| `src/screens` | One file for each screen |
| `tests` | Tests for the content and the engine |

## Add content

- **Question:** add a `q(...)` entry in `src/content/questions`. Write the correct option first. The game shuffles options, so never refer to one by letter. The tests check structure and that every objective is covered.
- **Mission:** add a file in `src/content/missions` and list it in `index.ts`. A mission is a list of steps: `decision`, `allocate`, `question` and `event`. An event can depend on a flag set by an earlier decision.

## Saved progress

Progress is stored in the browser's localStorage under `capm-command:save`, with a version number. When the shape of `SaveData` changes, raise `SAVE_VERSION` in `src/engine/save.ts` and add a migration for the old version.

## How the numbers work

- **Mastery** uses the last 40 answers in a domain and the last 5 on an objective. Bands start at 60, 75 and 90%. They are internal to the game.
- **Readiness** averages the recent accuracy on all 60 objectives, weighted by exam domain. An objective that was never practiced counts as zero.
- **Review** brings questions back after 1, 3, 7, 14, 30 and 60 days. A miss starts the cycle again.
- **Mission score** is 20% budget, 20% schedule, 30% quality and 30% stakeholder trust.

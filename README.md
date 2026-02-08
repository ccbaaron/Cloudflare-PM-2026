# Daily Support View

A prototype that aggregates and analyzes product feedback from multiple channels (Support, Discord, GitHub, email, X, community forums) so you can see themes, urgency, value, and sentiment in one place.

## Features

- **Dashboard** — Summary cards (total items, high urgency, negative sentiment, themes), filters by source/sentiment/urgency/theme, and a searchable feedback list.
- **Analysis** — Sentiment (Workers AI when configured, otherwise keyword-based), urgency, value, and thematic tags (e.g. Payments, Sales Interface, Reconciliation, Vendor Experience).
- **Daily digest** — Text digest of high-urgency and negative-sentiment feedback, built by a Workflow and triggerable on a schedule.
- **Optional persistence** — D1 can store feedback; the app works without it using built-in mock data.

## Cloudflare products used

| Product     | Role |
|------------|------|
| **Workers** | Serves the dashboard and API routes; runs the scheduled handler. |
| **Workers AI** | Sentiment analysis on feedback (when the AI binding is configured). |
| **Workflows** | Builds the daily digest from feedback (and optional D1). |
| **Cron** | Triggers the digest workflow on a schedule. |
| **D1** (optional) | Stores feedback; enable in config and run migrations to use. |

## Run locally

```bash
npm run dev
```

Open **http://127.0.0.1:8787**.

| Route | Description |
|-------|-------------|
| `GET /` | Dashboard |
| `GET /api/feedback` | `{ feedback, summary }` JSON |
| `GET /api/digest` | Plain-text digest |

## Deploy

```bash
npx wrangler deploy
```

Runs with Workers, AI, Workflows, and Cron. No D1 or secrets required; the app uses built-in mock feedback when D1 is not configured.

## Optional: enable D1

1. Create a database: `npx wrangler d1 create feedback-pulse-db`
2. In `wrangler.jsonc`, uncomment the `d1_databases` block and set `database_id` and `preview_database_id` from the command output.
3. Apply migrations:
   - Local: `npx wrangler d1 execute feedback-pulse-db --local --file=./migrations/0000_create_feedback.sql`
   - Remote: `npx wrangler d1 execute feedback-pulse-db --remote --file=./migrations/0000_create_feedback.sql`
4. Seed: `POST` to `https://<your-worker>.<account>.workers.dev/api/seed`

After that, `/api/feedback` and the digest use D1 when it has data.

## Project structure

- `src/index.js` — Worker routes and scheduled handler
- `src/data/feedback.js` — Mock feedback data
- `src/analysis.js` — Sentiment (AI) and keyword-based urgency, value, themes
- `src/digest.js` — Digest formatting
- `src/workflow.js` — Digest workflow
- `src/db.js` — D1 helpers
- `migrations/0000_create_feedback.sql` — D1 schema

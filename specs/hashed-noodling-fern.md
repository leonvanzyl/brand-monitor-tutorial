# AI Brand Monitor — Implementation Plan

## Context
Tutorial project for a YouTube video sponsored by Bright Data. The app demonstrates Bright Data's AI Scraper APIs by building a "brand monitor" that scrapes multiple LLM platforms (ChatGPT, Perplexity, Gemini, Grok, Copilot) **plus Google SERP as a baseline**, to see how they respond to user prompts — specifically whether they mention a given brand, where it ranks, and the sentiment. Must be practical, tutorial-friendly, and visually polished. No auth, no over-engineering.

---

## Architecture

- **Framework**: Next.js 16.2.1 (App Router) + React 19 + TypeScript
- **Styling**: Tailwind CSS v4 (use frontend-design skill for polish)
- **Database**: SQLite via Drizzle ORM (`better-sqlite3` driver)
- **API Integration**: Bright Data Web Scraper API (synchronous endpoint)

---

## File Structure

```
app/
  layout.tsx                              # Root layout with sidebar nav
  page.tsx                                # Redirect to /dashboard
  globals.css                             # Tailwind v4 theme
  dashboard/
    page.tsx                              # All projects overview
  projects/
    [id]/
      page.tsx                            # Project detail: prompts, scan, results
  api/
    projects/
      route.ts                            # GET all, POST create
      [id]/
        route.ts                          # GET one, DELETE
        prompts/
          route.ts                        # POST add, DELETE remove
        scans/
          route.ts                        # POST trigger scan
    scans/
      [scanId]/
        route.ts                          # GET poll scan status
lib/
  db/
    index.ts                              # Drizzle client + SQLite connection
    schema.ts                             # Drizzle table definitions
    migrate.ts                            # Run migrations on startup
  platforms.ts                            # Platform configs (name, datasetId, url)
  bright-data.ts                          # Bright Data API client
  analysis.ts                             # Brand mention detection + sentiment
drizzle/
  migrations/                             # Auto-generated migration SQL files
drizzle.config.ts                         # Drizzle Kit config
components/
  sidebar.tsx                             # App nav (client)
  project-card.tsx                        # Dashboard card
  create-project-dialog.tsx               # New project modal (client)
  prompt-list.tsx                         # Prompt management (client)
  scan-button.tsx                         # Run scan trigger (client)
  scan-results.tsx                        # Results grid with platform tabs (client)
  platform-badge.tsx                      # Platform name/icon badge
  mention-indicator.tsx                   # Mentioned yes/no visual
  sentiment-badge.tsx                     # Positive/Neutral/Negative
  trend-chart.tsx                         # Historical trend (simple CSS bars)
```

---

## Database Schema (Drizzle + SQLite)

### Tables

**projects**
| Column | Type | Notes |
|--------|------|-------|
| id | text (PK) | `crypto.randomUUID()` |
| name | text | e.g. "Acme CRM" |
| brandName | text | The brand to search for |
| brandAliases | text | JSON array of alternative names |
| createdAt | integer | Unix timestamp |
| updatedAt | integer | Unix timestamp |

**prompts**
| Column | Type | Notes |
|--------|------|-------|
| id | text (PK) | |
| projectId | text (FK → projects) | |
| text | text | The search prompt |
| createdAt | integer | |

**scans**
| Column | Type | Notes |
|--------|------|-------|
| id | text (PK) | |
| projectId | text (FK → projects) | |
| status | text | `pending` / `running` / `completed` / `failed` |
| startedAt | integer | |
| completedAt | integer | nullable |

**scan_results**
| Column | Type | Notes |
|--------|------|-------|
| id | text (PK) | |
| scanId | text (FK → scans) | |
| platform | text | e.g. `chatgpt`, `perplexity`, `serp` |
| promptId | text (FK → prompts) | |
| promptText | text | Denormalized for convenience |
| mentioned | integer | 0 or 1 (SQLite boolean) |
| ranking | integer | nullable — position in list |
| sentiment | text | `positive` / `neutral` / `negative` / `not_mentioned` |
| context | text | Sentences around the mention |
| rawResponse | text | Full response from the platform |
| competitors | text | JSON array of other brands mentioned |

---

## Platforms (5 LLMs + SERP baseline)

| Platform | Known Dataset ID | URL |
|----------|-----------------|-----|
| ChatGPT | `gd_m7aof0k82r803d5bjm` | `https://chatgpt.com/` |
| Perplexity | *(get from dashboard)* | `https://www.perplexity.ai/` |
| Gemini | *(get from dashboard)* | `https://gemini.google.com/` |
| Grok | *(get from dashboard)* | `https://grok.com/` |
| Copilot | *(get from dashboard)* | `https://copilot.microsoft.com/` |
| Google SERP | `gd_mfz5x93lmsjjjylob` | *(SERP endpoint)* |

**How to get missing dataset IDs**: In your Bright Data dashboard, go to the Scrapers Marketplace → find each AI scraper → the dataset ID appears in the URL (`/cp/scrapers/gd_xxx`) or in the Code examples panel. Alternatively, call `GET https://api.brightdata.com/datasets/list` with your API key to get all available dataset IDs.

---

## Scan Flow

1. User clicks "Run Scan" → POST `/api/projects/[id]/scans`
2. API creates a scan row (`status: 'running'`)
3. **Fire all platform requests in parallel** using `Promise.allSettled()` — one request per (prompt × platform) combo. This avoids sequential waterfalls (Vercel best practice: `async-parallel`). Start all promises early, await late (`async-api-routes`).
4. For each combo: calls Bright Data sync endpoint `POST https://api.brightdata.com/datasets/v3/scrape?dataset_id=ID&format=json` with `[{ url, prompt }]`
5. **For SERP**: same endpoint but with the SERP dataset ID — returns organic search results for comparison
6. Raw responses analyzed by `lib/analysis.ts` for:
   - **Brand mention**: word-boundary regex match for brand name + aliases
   - **Ranking**: detect numbered lists, find brand's position
   - **Sentiment**: keyword-based (positive/negative indicator words in surrounding sentences)
   - **Context**: extract sentence(s) around the mention
7. Each result inserted into `scan_results` table
8. Scan row updated to `status: 'completed'`
9. Response returned → UI refreshes with results

> `Promise.allSettled` (not `Promise.all`) so one platform failing doesn't kill the whole scan.

---

## Pages

| Route | Type | Purpose |
|-------|------|---------|
| `/` | Server | Redirect to `/dashboard` |
| `/dashboard` | Server | Grid of project cards with latest scan status |
| `/projects/[id]` | Server | Project detail: prompts, scan button, results, trends |

---

## API Routes

| Endpoint | Methods | Purpose |
|----------|---------|---------|
| `/api/projects` | GET, POST | List/create projects |
| `/api/projects/[id]` | GET, DELETE | Get/delete project |
| `/api/projects/[id]/prompts` | POST, DELETE | Add/remove prompts |
| `/api/projects/[id]/scans` | POST | Trigger a new scan |
| `/api/scans/[scanId]` | GET | Poll scan status |

---

## Dependencies to Install

```
npm install drizzle-orm better-sqlite3
npm install -D drizzle-kit @types/better-sqlite3
```

---

## Environment Variables (`.env.local`)

```
BRIGHT_DATA_API_KEY=
DATASET_CHATGPT=gd_m7aof0k82r803d5bjm
DATASET_PERPLEXITY=gd_...
DATASET_GEMINI=gd_...
DATASET_GROK=gd_...
DATASET_COPILOT=gd_...
DATASET_GOOGLE_SERP=gd_mfz5x93lmsjjjylob
```

---

## Implementation Order

1. **Database Setup**: Install deps, `lib/db/schema.ts`, `lib/db/index.ts`, `drizzle.config.ts`, generate + run migrations
2. **Platform Config**: `lib/platforms.ts`
3. **API Core**: Project & prompt CRUD routes
4. **Bright Data Integration**: `lib/bright-data.ts`, `lib/analysis.ts`
5. **Scan Flow**: Scan trigger route + poll route
6. **UI Shell**: Root layout with sidebar, globals.css theme, redirect page
7. **Dashboard Page**: Project cards grid, create project dialog
8. **Project Page**: Prompts list, scan button, results display, trend chart
9. **Polish**: Use frontend-design skill for visual refinement

---

## Next.js 16 Notes
- `params` is a `Promise` — must `await params` in pages and route handlers
- Server Components by default; `'use client'` only for interactive components
- Route handlers: export named functions (`GET`, `POST`, etc.) from `route.ts`
- Tailwind v4: `@import "tailwindcss"` + `@theme inline` blocks, no config file

---

## Vercel React Best Practices Applied
- **Parallel API calls** (`async-parallel`): All Bright Data scrapes fire concurrently via `Promise.allSettled()`
- **No waterfall chains in routes** (`async-api-routes`): Start all promises early, await late in scan route handler
- **Suspense boundaries** (`async-suspense-boundaries`): Dashboard and project pages use `<Suspense>` with skeleton fallbacks so the page shell renders immediately while DB queries stream in
- **Parallel server component fetching** (`server-parallel-fetching`): Sidebar and page content are sibling async server components (not parent→child) so their data fetches run in parallel
- **Minimal serialization** (`server-serialization`): Only pass the specific fields client components need as props — not full DB rows with `rawResponse` etc.

---

## Verification
1. Run `npm run dev` and navigate to `/dashboard`
2. Create a project with a brand name and prompts
3. Trigger a scan and verify Bright Data API is called correctly
4. Confirm results show mention detection, ranking, and sentiment
5. Verify SERP baseline appears alongside LLM results
6. Run a second scan and verify trend data appears
7. Check that all data persists across page refreshes (SQLite DB)

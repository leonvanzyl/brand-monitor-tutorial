# AI Brand Monitor — Implementation Plan

## Context

This is a tutorial project for a YouTube sponsorship with Bright Data. The app demonstrates how to use Bright Data's Web Scraper APIs (LLM scrapers) to monitor brand mentions across multiple AI platforms. The audience is developers/AI builders. The code needs to be clean, simple, and tutorial-friendly — no auth, no scheduling complexity.

The app lets users create brand projects, add prompts, and trigger scans that query multiple LLMs (ChatGPT, Perplexity, Gemini, Grok, Copilot) in parallel via Bright Data, then displays which models mention the brand, with a Google SERP baseline for comparison.

---

## Tech Stack

- Next.js 16.2.1 (React 19, App Router, Turbopack)
- TypeScript strict mode
- Tailwind CSS v4
- SQLite + Drizzle ORM (local file DB — zero setup, no external services)
- Bright Data Web Scraper APIs

### Next.js 16 Breaking Changes to Follow
- `params` and `searchParams` are Promises — must `await` them in pages, layouts, and route handlers
- `cookies()` and `headers()` are async
- Fetch requests are NOT cached by default
- Use `PageProps<'/path/[param]'>` type helpers where available

---

## File Structure

```
lib/
  db/
    index.ts              -- Drizzle client instance (SQLite connection)
    schema.ts             -- Drizzle table definitions (projects, prompts, scans, scan_results)
    queries.ts            -- Reusable query functions (getProjects, createScan, etc.)
  constants.ts            -- Dataset IDs, model configs, API URLs
  bright-data.ts          -- Bright Data API client (trigger + poll)

drizzle.config.ts         -- Drizzle Kit config (SQLite file path, schema location)

app/
  layout.tsx              -- Root layout with app header/nav
  page.tsx                -- Dashboard: project list + create form
  globals.css             -- Tailwind v4 theme + custom styles
  actions.ts              -- Server Actions (create project, add/delete prompt, delete project)
  projects/
    [id]/
      page.tsx            -- Project detail: prompts, trigger scan, results
  api/
    projects/
      [id]/
        scans/
          route.ts        -- POST: trigger scan across LLMs
    scans/
      [scanId]/
        route.ts          -- GET: poll/fetch scan results

components/
  Header.tsx              -- App nav bar
  ProjectCard.tsx         -- Dashboard project summary card
  CreateProjectForm.tsx   -- Client: create new project
  AddPromptForm.tsx       -- Client: add prompt to project
  ScanRunner.tsx          -- Client: model selection + trigger + polling + results display
  ScanResultsGrid.tsx     -- Client: side-by-side model comparison grid
  MentionBadge.tsx        -- Green/red mention indicator
  ScanHistoryList.tsx     -- Past scans list with expandable results

sqlite.db                 -- SQLite database file (gitignored, created at runtime)
```

---

## Database Schema (`lib/db/schema.ts`)

Four tables using Drizzle ORM with SQLite:

```typescript
// projects — brand monitoring projects
projects = sqliteTable("projects", {
  id:        text("id").primaryKey(),          // crypto.randomUUID()
  name:      text("name").notNull(),
  brand:     text("brand").notNull(),          // target phrase for mention detection
  createdAt: text("created_at").notNull(),     // ISO string
})

// prompts — questions to ask LLMs, belongs to a project
prompts = sqliteTable("prompts", {
  id:        text("id").primaryKey(),
  projectId: text("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  text:      text("text").notNull(),
  createdAt: text("created_at").notNull(),
})

// scans — a single scan run across multiple models
scans = sqliteTable("scans", {
  id:        text("id").primaryKey(),
  projectId: text("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  brand:     text("brand").notNull(),          // snapshot of brand at scan time
  status:    text("status").notNull(),         // "running" | "completed" | "partial"
  createdAt: text("created_at").notNull(),
})

// scan_results — one row per model × prompt in a scan
scanResults = sqliteTable("scan_results", {
  id:         text("id").primaryKey(),
  scanId:     text("scan_id").notNull().references(() => scans.id, { onDelete: "cascade" }),
  model:      text("model").notNull(),         // "chatgpt" | "perplexity" | etc.
  prompt:     text("prompt").notNull(),
  snapshotId: text("snapshot_id").notNull(),
  status:     text("status").notNull(),        // "pending" | "ready" | "error"
  answerText: text("answer_text"),
  mentioned:  integer("mentioned", { mode: "boolean" }),
  error:      text("error"),
})
```

### Drizzle Setup
- **Driver**: `better-sqlite3` (synchronous, zero-config, perfect for tutorials)
- **Config**: `drizzle.config.ts` pointing to `./sqlite.db` and `./lib/db/schema.ts`
- **Migrations**: Use `drizzle-kit push` to sync schema (simpler than migration files for a tutorial)
- **Client**: Single `db` instance exported from `lib/db/index.ts`

### Dependencies to Install
```
npm install drizzle-orm better-sqlite3
npm install -D drizzle-kit @types/better-sqlite3
```

---

## Bright Data Integration (`lib/bright-data.ts`)

### Trigger Flow
```
POST https://api.brightdata.com/datasets/v3/scrape
  ?dataset_id={id}&notify=false&include_errors=true
Authorization: Bearer {BRIGHT_DATA_API_KEY}
Body: { "input": [{ "url": "model_url", "prompt": "...", "country": "us" }] }
→ Returns { snapshot_id: "..." }
```

### Poll Flow
```
GET https://api.brightdata.com/datasets/v3/snapshot/{snapshot_id}
Authorization: Bearer {BRIGHT_DATA_API_KEY}
→ 202 = still processing (retry)
→ 200 = ready, body contains results with answer_text
```

### Dataset IDs
| Model | Dataset ID |
|-------|-----------|
| ChatGPT | `gd_m7aof0k82r803d5bjm` |
| Perplexity | `gd_m7dhdot1vw9a7gc1n` |
| Gemini | `gd_mbz66arm2mf9cu856y` |
| Grok | `gd_m8ve0u141icu75ae74` |
| Copilot | `gd_m7di5jy6s9geokz8w` |
| Google SERP | `gd_mfz5x93lmsjjjylob` |

### Mention Detection
Case-insensitive substring match of `brand` in `answerText`. Falls back to searching full JSON payload if structured text extraction fails.

---

## API Routes

### POST `/api/projects/[id]/scans` — Trigger Scan
1. Query project from DB (get brand), query its prompts
2. Accept `{ models?: string[] }` from body (default: all 5 LLMs)
3. For each prompt × model, call `triggerScrape()` in parallel via `Promise.allSettled()`
4. Also trigger Google SERP for each prompt
5. Insert `scan` row + all `scan_results` rows with `status: "pending"` and their `snapshotId`
6. Return `{ scanId }` immediately

### GET `/api/scans/[scanId]` — Poll Results
1. Query scan + its scan_results from DB
2. For each result still `"pending"`, call `pollSnapshot()`
3. If snapshot returns 200: extract `answerText`, compute `mentioned`, update the row in DB
4. Update scan status: "completed" if all done, "partial" if some done, "running" if none
5. Return full scan with results

This "lazy polling" pattern means the client drives the polling cycle by hitting this endpoint every 3 seconds — no background workers needed.

---

## Pages

### Dashboard (`app/page.tsx`) — Server Component
- Query all projects from DB (with prompt count and latest scan status via joins)
- Grid of `ProjectCard` components (name, brand, prompt count, last scan summary)
- `CreateProjectForm` (client component) for adding new projects
- Empty state when no projects exist

### Project Detail (`app/projects/[id]/page.tsx`) — Server Component
- `await params` to get project ID (Next.js 16)
- Show project name/brand
- List of prompts with delete buttons
- `AddPromptForm` to add new prompts
- `ScanRunner` — the main interactive component:
  - Model selection checkboxes
  - "Run Scan" button
  - Polling progress UI
  - `ScanResultsGrid` showing results as they come in
- `ScanHistoryList` for past scans

---

## Server Actions (`app/actions.ts`)

- `createProject(formData)` → insert into projects table, `revalidatePath("/")`
- `addPrompt(projectId, formData)` → insert into prompts table, `revalidatePath(...)`
- `deletePrompt(promptId)` → delete from prompts table, `revalidatePath(...)`
- `deleteProject(projectId)` → delete from projects table (cascade deletes prompts + scans + results), `revalidatePath("/")`

---

## Client Component: ScanRunner

This is the core interactive piece. Flow:
1. User selects models (checkboxes, all selected by default)
2. Clicks "Run Scan"
3. POST to `/api/projects/[id]/scans` → gets `scanId`
4. Starts polling GET `/api/scans/[scanId]` every 3 seconds
5. Updates UI progressively as each model result comes in
6. Shows `ScanResultsGrid` with results
7. Stops polling when scan status is "completed"

---

## UI Design Direction

Use the **frontend-design skill** for polish. Target aesthetic:
- Clean SaaS dashboard (analytics tool feel — think Semrush/Ahrefs)
- Geist font (already configured)
- Mention indicators: `emerald` = mentioned, `rose` = not mentioned, `zinc` = pending
- Cards with subtle shadows, rounded corners
- Results grid: rows = prompts, columns = models, cells show mention badge + truncated answer
- Google SERP column distinguished visually as "baseline"
- Responsive layout

---

## Environment Variables (`.env.local`)

Update with all dataset IDs:
```
BRIGHT_DATA_API_KEY=
DATASET_CHATGPT=gd_m7aof0k82r803d5bjm
DATASET_PERPLEXITY=gd_m7dhdot1vw9a7gc1n
DATASET_GEMINI=gd_mbz66arm2mf9cu856y
DATASET_GROK=gd_m8ve0u141icu75ae74
DATASET_COPILOT=gd_m7di5jy6s9geokz8w
DATASET_GOOGLE_SERP=gd_mfz5x93lmsjjjylob
```

Add `sqlite.db` to `.gitignore`.

---

## Implementation Order

1. **Install deps** — `drizzle-orm`, `better-sqlite3`, `drizzle-kit`, `@types/better-sqlite3`
2. **DB setup** — `lib/db/schema.ts`, `lib/db/index.ts`, `drizzle.config.ts`, run `drizzle-kit push`
3. **Constants** — `lib/constants.ts` (dataset IDs, model display names, API URLs)
4. **DB queries** — `lib/db/queries.ts` (reusable functions for CRUD on all tables)
5. **Bright Data client** — `lib/bright-data.ts`
6. **Server Actions** — `app/actions.ts`
7. **Scan API routes** — trigger + poll endpoints
8. **Layout + Dashboard** — `app/layout.tsx`, `app/page.tsx`, `CreateProjectForm`, `ProjectCard`
9. **Project Detail page** — `app/projects/[id]/page.tsx`, `AddPromptForm`
10. **Scan Runner + Results** — `ScanRunner`, `ScanResultsGrid`, `MentionBadge`
11. **Scan History** — `ScanHistoryList` with expandable past results
12. **Styling polish** — Apply frontend-design skill for final look

---

## Verification

1. Start dev server (`npm run dev`)
2. Create a project with a brand name (e.g., "Bright Data")
3. Add prompts (e.g., "What tools monitor search results in LLMs?")
4. Trigger a scan with 2-3 models selected
5. Verify polling works and results populate progressively
6. Check mention detection accuracy
7. Verify scan history persists across page refreshes
8. Test creating multiple projects and switching between them

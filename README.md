# AI Brand Monitor

Track how AI language models mention your brand. Monitor responses from ChatGPT, Perplexity, Gemini, Grok, Microsoft Copilot, and Google Search using [Bright Data](https://brightdata.com) web scraping APIs.

## Features

- **Project Management** — Create projects to track specific brands
- **Custom Prompts** — Define prompts (e.g., "best CRM for startups") that run across multiple LLMs
- **Multi-Model Scanning** — Trigger scans across ChatGPT, Perplexity, Gemini, Grok, Copilot, and Google SERP in parallel
- **Brand Mention Detection** — Automatically detect whether your brand was mentioned in each response
- **Scan History** — Track and review all previous scans

## Tech Stack

- **Framework:** Next.js (App Router), React, TypeScript
- **Database:** SQLite (better-sqlite3) with Drizzle ORM
- **Styling:** Tailwind CSS
- **APIs:** Bright Data Web Scraper

## Getting Started

### Prerequisites

- Node.js 18+
- [Bright Data](https://brightdata.com) API key

### Setup

```bash
# Install dependencies
npm install

# Create environment file
cp env.example .env.local
```

Add your Bright Data API key to `.env.local`:

```
BRIGHT_DATA_API_KEY=your_api_key_here
```

The dataset IDs are pre-configured in `env.example` — no changes needed for those.

```bash
# Initialize the database
npx drizzle-kit push

# Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to use the app.

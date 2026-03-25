Hello there. Alright, I need your assistance with setting up a project that will be used in a YouTube tutorial. This is actually a sponsorship with Bright Data, where they are trying to showcase an API that they developed. I'm going to share with you a couple of things:

- I'll share with you the documentation to their API.
- I'm going to share with you as well the rough idea of what it will build throughout this tutorial. The style of the video will be tutorial-based, where I will show viewers (my audience are typically developers or people who use AI to build solutions). For the most part, we'll use coding agents to build out all the technical stuff, but all I need you to do is to set up the actual project as a whole so I can kind of have a look at what you did and reverse engineer it. I'm going to share with you the documentation to their API, then I'm going to share with you a rough outline of the project that they would like us to create in this video. In other words, the project I want you to create right now, you are starting off with a Next.js project so that you can just kind of replace the home page and everything with whatever is needed to build this application. You can also use the frontend design skill to make it look pretty. Oh, and the reason I gave you all the context about this being a tutorial is that I do not want you to over-engineer this. The final product should just be sufficient for a tutorial-based video. We do not want to add complex things like user authentication or Postgres databases or anything like that. Just try and keep the project practical and simple enough.

<BD DOCS>
https://docs.brightdata.com/datasets/scrapers/scrapers-library/ai-scrapers#overview

<CREATIVE BRIEF FOR SPONSORSHIP>
Please retrieve the details from the GitHub repo and their docs to get a better understanding of their unified llm scraper and llm mentions tracker.

Influencer Creative Brief
Title/Theme: Bright Data: Unified LLM Scrapers for LLM Visibility (Mentions Tracking at Scale)
Primary audience: developers building marketing platforms (SEO/AEO/GEO), competitive intel, brand monitoring, AI copilots in SaaS.
Video goal: make “LLM visibility monitoring” feel inevitable, then prove it’s shippable today by demoing multi‑LLM prompt execution + structured outputs + scale patterns using Bright Data.
Must-use references (on screen / in description):
Unified LLM Scraper (repo): https://github.com/brightdata/brightdata-agent-showcase/tree/main/agents/seo/unified-llm-scraper
LLM Mentions Tracker (tutorial): https://brightdata.com/blog/ai/build-an-llm-mentions-tracker

https://www.linkedin.com/feed/update/urn:li:activity:7424379345814585344/

1. The narrative (storyline the influencer follows)
   The shift
   Users increasingly ask LLMs for comparisons, recommendations, and “is X legit?” queries. These answers shape perception without a click creating a visibility blind spot for marketing tools that only track Google.

Source: https://click-vision.com/zero-click-search-statistics

Why it matters for marketing platforms
LLMs are now a top-of-funnel “answer layer.” Marketing platforms need to measure:
Brand mentions + ordering (who appears, where, and why)
Language/sentiment (praise, caveats, warnings)
Answer structure (ranked lists, categories, “best for…” framing)
Variance by prompt, time, geo, and model
The real developer problem
Not “ask an LLM once,” but:
run hundreds/thousands of prompts
across multiple LLM providers
repeat daily/weekly to detect drift
output structured, comparable data that can go into dashboards/warehouses
Where Bright Data fits
Bright Data provides the infrastructure to execute prompts across multiple LLM providers at scale using Web Scraper APIs, returning normalized outputs that are easy to compare and track over time.
Then SERP API complements it by giving the classic-search baseline for alignment: “What does Google show vs what do LLMs say?”

2. What to demonstrate (the “wow” moments)
   Wow #1 — One prompt → many LLMs (parallel)
   Run the same prompt across multiple LLMs (as shown in the tutorial’s supported set):
   ChatGPT, Perplexity, Gemini, Grok, Microsoft Copilot
   (Choose 3–5 for the video.)
   Key message: “Same question, multiple models, comparable outputs—no manual tab-switching.”
   Wow #2 — Structured output (ready for product ingestion)
   Show results as structured JSON (or a simple UI/table) and extract at least:
   model_name
   prompt
   country (optional)
   answer_text (or equivalent)
   mentioned: true/false for the tracked brand
   raw payload saved for auditing
   Wow #3 — Repeatability pattern (trigger → snapshot → store)
   Demonstrate the production pattern from the mentions tracker tutorial:
   trigger a run → get snapshot_id
   poll until ready (202 while running, 200 when ready)
   persist output (files/db) for history + trending
   Wow #4 — Scale up without rewriting
   Start with 1 prompt, then show:
   a prompt list (bulk run), and/or
   a scheduler / daily monitoring loop (even if simplified)

3. Demo blueprint (recommended structure for a 10–15 min video)
   Chapter 1 — Problem setup
   “Search is changing: recommendations are moving into LLM answers.”
   “If your platform can’t measure LLM mentions, you’re missing demand signals.”
   Chapter 2 — Live demo: unified LLM execution
   Open repo or local project.
   Set a prompt like:
   “Who are the best residential proxy providers?”
   or a marketing-tool example:
   “Best CRM for startups under 50 employees”
   Execute across 3–5 models in parallel.
   Chapter 3 — Parse insights
   Show mention detection: “Does Brand X appear?”
   Show ordering/context: quick highlight (top list vs narrative vs caveats).
   Optional: run with a country parameter to show geo variance.
   Chapter 4 — Align with SERP
   Use SERP API to fetch Google/Bing results for the same query set.
   Explain: “SERP is the baseline; LLM is the answer layer. Together this is modern visibility.”
   Chapter 5 — Scaling & next steps
   Explain how to schedule prompt runs daily and store history.
   Close with: “Now you can build dashboards, alerts, and competitive monitoring—without building the plumbing yourself.”
   Explain how this is the infrastructure layer required to integrate with existing platforms.

4. Technical guardrails (what we want said precisely)
   Use these concrete, defensible statements
   “We’re executing prompts across multiple LLMs using Bright Data’s Web Scraper APIs and collecting normalized outputs.”
   “The workflow/process is trigger → snapshot → download → store, so you can monitor changes over time.”
   “SERP API gives you the classic search baseline to compare against LLM outputs.”
   Avoid / do not imply
   Don’t imply official partnerships with the LLM vendors unless explicitly approved.
   Don’t claim deterministic outputs; say “monitor drift/variance.”

5. Assets & links (must include)
   Repo: Unified LLM Scraper
   https://github.com/brightdata/brightdata-agent-showcase/tree/main/agents/seo/unified-llm-scraper
   Tutorial: Build a Scalable LLM Mentions Tracker with Bright Data
   https://brightdata.com/blog/ai/build-an-llm-mentions-tracker
   Products referenced (verbal):
   Web Scraper APIs: https://brightdata.com/products/web-scraper
   SERP API: https://brightdata.com/products/serp-api

6. Topics to cover - in video
   Supported LLM scrapers: ChatGPT, Perplexity, Gemini, Grok, CoPilot
   Preferred product naming on-screen: “Web Scraper APIs (LLM scrapers)” + “SERP API.”
   Demos available:
   https://brightdata.com/blog/ai/build-an-llm-mentions-tracker.

Add Geotargetting

7. Proof it’s already being integrated
   Purpose: bridge “this is coming” → “this is already a product category,” by showing a realistic integration-style workflow: a marketing platform (or SEO tool) running a query, collecting multi‑LLM outputs, and turning it into a trackable signal.
   On-screen demo prompt (use exactly this)
   “What tools monitor search results in LLMs?”
   What the influencer should show (integration-style, not just a script run)
   Run the prompt in the Unified LLM Scraper UI/tool (select 3–5 models)
   Execute in parallel (fast comparison).
   Show the normalized results view
   Each model’s response in a separate tab/panel
   A quick “extracted signals” summary row per model:
   model_name
   mentioned_tools[] (simple first pass: regex / keyword list)
   answer_shape (list vs narrative)
   notes (caveats like “depends,” “not always accurate,” etc.)
   Show how this becomes a platform feature
   Save the run (JSON output) as an artifact
   Explain: “This is what a marketing platform would store nightly: prompt + model + geo + answer + extracted mentions.”
   Talk track (what to say while running it)
   “Teams are already integrating LLM visibility into their products the same way they integrated SERP rank tracking years ago, except now it’s multi-model, answers drift, and geo/prompt variance matters.”
   “This tool is the collection layer: run the prompt across models, normalize the payload, and store it so you can trend it over time.”
   Why this specific prompt works
   It’s self-referential (the LLM will produce a category map of tools, terms, and competitors).
   It demonstrates answer variance immediately (different models will list different tools, in different orders, with different framing).
   It creates a natural segue into the close: “If you don’t collect this at scale, you don’t know where you appear.”

8. Closing guidelines
   What the close should accomplish (in order)
   Synthesize what we learned from the demo (multi-LLM + variance + structure).
   Translate it into a product implication for marketing platforms (this is a new visibility surface).
   End with clear next steps (what to click/run/read) without sounding salesy.

Storyline links
Core “how it works” storyline (multi‑LLM prompt execution + monitoring)
Unified LLM Scraper (repo / demo tool):
https://github.com/brightdata/brightdata-agent-showcase/tree/main/agents/seo/unified-llm-scraper
Build a Scalable LLM Mentions Tracker with Bright Data (architecture + workflow):
https://brightdata.com/blog/ai/build-an-llm-mentions-tracker
Product links (what the influencer names + uses)
Web Scraper APIs (LLM scrapers live under this product family):
https://brightdata.com/products/web-scraper
SERP API (baseline + alignment vs LLM answers):
https://brightdata.com/products/serp-api
Bright Data docs links (for defensible feature references)
Web Scraper API overview (sync/async concepts, delivery formats/options):
https://docs.brightdata.com/datasets/scrapers/scrapers-library/overview
Web Scraper API FAQs (formats, real-time vs batch notes):
https://docs.brightdata.com/datasets/scrapers/scrapers-library/faqs
Scraper Studio API – Getting started (trigger/poll workflows; batch vs real-time):
https://docs.brightdata.com/api-reference/scraper-studio-api/Getting_started_wtih_the_API

<APP IDEA>
Hi Noah,

Thanks for sending through the brief - I've gone through it in detail and I'm excited about this one. The concept fits naturally with what my audience expects from my channel. I wanted to share my planned approach to make sure we're aligned before I start production.

My channel focuses on building real applications using AI coding agents (specifically Claude Code), so rather than a script-level demo, I'll be building a full SaaS-style "AI Brand Monitor" application live on camera. Here's the concept:

The app lets users create brand projects (e.g. "Acme CRM") and add prompts their customers might ask - things like "What's the best CRM for startups?" or "Is Acme CRM any good?" When the user triggers a scan, the app sends each prompt across multiple LLM platforms (ChatGPT, Perplexity, Gemini, Grok, Copilot) in parallel via Bright Data's Web Scraper APIs, then parses the results into a dashboard showing:

• Which models mention the brand (and which don't)
• Where the brand ranks in each response
• The sentiment/context around each mention
• How answers differ across models
• A Google baseline via SERP API for comparison

For the monitoring and repeatability angle, I'll integrate a scheduling system (Inngest) to run automated daily scrapes across all tracked brands and prompts - demonstrating the full trigger → snapshot → store → trend pattern from the brief. Users can also trigger ad hoc scrapes at any point. Historical data gets stored so the dashboard can show trends over time (e.g. "You were mentioned in 3/5 models last week, now 4/5").

One point I'll make sure to address in the video is why Bright Data's approach is fundamentally different from using a unified API like OpenRouter or LiteLLM. Those hit the raw model via API, but Bright Data scrapes the actual consumer-facing platforms - meaning you get the real answer a user would see, including web search results, citations, and platform-specific formatting. That's the critical distinction for brand monitoring, and I think it's a key "aha" moment for viewers.

The demo prompt from the brief ("What tools monitor search results in LLMs?") fits perfectly as a live example during the build - it's self-referential and will immediately show answer variance across models.

Let me know if this aligns with what you had in mind, or if there's anything you'd like me to adjust.

Best,
Leon

REPLY FROM SPONSOR ON IDEA:
I love the idea.

Although they are not our direct audience - our goal is to get in front of LLM tracking tools (like Semrush and aHrefs).

Your concept will show how easy it is to integrate our LLM scrapers via API, and this should be able to draw their attention.

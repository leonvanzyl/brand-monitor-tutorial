import { BRIGHT_DATA_API_BASE, LLM_MODELS, SERP_CONFIG } from "./constants";
import type { ModelKey } from "./constants";
import fs from "fs";
import path from "path";

const API_KEY = process.env.BRIGHT_DATA_API_KEY!;
const DEBUG_LOG = path.join(process.cwd(), "debug-bright-data.log");

function debugLog(label: string, data: unknown) {
  const entry = `[${new Date().toISOString()}] ${label}\n${JSON.stringify(data, null, 2)}\n\n`;
  fs.appendFileSync(DEBUG_LOG, entry);
}

function authHeaders() {
  return {
    Authorization: `Bearer ${API_KEY}`,
    "Content-Type": "application/json",
  };
}

export interface TriggerResult {
  snapshot_id: string | null;
  // If the API returned data synchronously (within timeout)
  immediateData?: Record<string, unknown>[];
}

export async function triggerScrape(
  model: ModelKey,
  prompt: string,
  country = "us"
): Promise<TriggerResult> {
  const config = LLM_MODELS[model];
  const input: Record<string, string> = { url: config.url, prompt };
  if (config.supportsCountry && country) {
    input.country = country;
  }
  const requestBody = { input: [input] };
  const url = `${BRIGHT_DATA_API_BASE}/scrape?dataset_id=${config.datasetId}&notify=false&include_errors=true`;

  debugLog(`TRIGGER REQUEST [${model}]`, { url, datasetId: config.datasetId, body: requestBody });

  const res = await fetch(url, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(requestBody),
  });

  if (!res.ok) {
    const text = await res.text();
    debugLog(`TRIGGER ERROR [${model}]`, { status: res.status, response: text });
    throw new Error(`Bright Data trigger failed (${res.status}): ${text}`);
  }

  const data = await res.json();
  debugLog(`TRIGGER RESPONSE [${model}]`, data);

  // Async response — got a snapshot_id to poll later
  if (data.snapshot_id) {
    return { snapshot_id: data.snapshot_id };
  }

  // Sync response — data came back immediately (array of results)
  if (Array.isArray(data)) {
    return { snapshot_id: null, immediateData: data };
  }

  // Single object response
  return { snapshot_id: null, immediateData: [data] };
}

export async function triggerSerpScrape(
  query: string,
  country = "us"
): Promise<TriggerResult> {
  const res = await fetch(
    `${BRIGHT_DATA_API_BASE}/scrape?dataset_id=${SERP_CONFIG.datasetId}&notify=false&include_errors=true`,
    {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({
        input: [{ url: `https://www.google.com/search?q=${encodeURIComponent(query)}`, country }],
      }),
    }
  );

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`SERP trigger failed (${res.status}): ${text}`);
  }

  const data = await res.json();

  if (data.snapshot_id) {
    return { snapshot_id: data.snapshot_id };
  }

  if (Array.isArray(data)) {
    return { snapshot_id: null, immediateData: data };
  }

  return { snapshot_id: null, immediateData: [data] };
}

export async function pollSnapshot(
  snapshotId: string
): Promise<{ status: "pending" | "ready"; data?: Record<string, unknown>[] }> {
  const res = await fetch(
    `${BRIGHT_DATA_API_BASE}/snapshot/${snapshotId}`,
    { headers: authHeaders() }
  );

  if (res.status === 202) {
    return { status: "pending" };
  }

  if (!res.ok) {
    throw new Error(`Poll failed (${res.status}): ${await res.text()}`);
  }

  const data = await res.json();
  return { status: "ready", data: Array.isArray(data) ? data : [data] };
}

export function extractAnswerText(
  payload: Record<string, unknown>[]
): string | null {
  const first = payload[0];
  if (!first) return null;

  if (typeof first.answer_text === "string") return first.answer_text;
  if (Array.isArray(first.data) && first.data[0]?.answer_text) {
    return first.data[0].answer_text;
  }
  if (typeof first.answer_html === "string") return first.answer_html;

  return JSON.stringify(first);
}

export function detectMention(text: string, brand: string): boolean {
  return text.toLowerCase().includes(brand.toLowerCase());
}

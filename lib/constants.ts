export const LLM_MODELS = {
  chatgpt: {
    name: "ChatGPT",
    datasetId: process.env.DATASET_CHATGPT!,
    url: "https://chatgpt.com",
    color: "#10a37f",
    supportsCountry: true,
  },
  perplexity: {
    name: "Perplexity",
    datasetId: process.env.DATASET_PERPLEXITY!,
    url: "https://www.perplexity.ai",
    color: "#20808d",
    supportsCountry: true,
  },
  gemini: {
    name: "Gemini",
    datasetId: process.env.DATASET_GEMINI!,
    url: "https://gemini.google.com",
    color: "#4285f4",
    supportsCountry: false,
  },
  grok: {
    name: "Grok",
    datasetId: process.env.DATASET_GROK!,
    url: "https://grok.com",
    color: "#1d9bf0",
    supportsCountry: true,
  },
  copilot: {
    name: "Copilot",
    datasetId: process.env.DATASET_COPILOT!,
    url: "https://copilot.microsoft.com",
    color: "#7b61ff",
    supportsCountry: false,
  },
} as const;

export const SERP_CONFIG = {
  name: "Google SERP",
  datasetId: process.env.DATASET_GOOGLE_SERP!,
} as const;

export type ModelKey = keyof typeof LLM_MODELS;
export const MODEL_KEYS = Object.keys(LLM_MODELS) as ModelKey[];

export const BRIGHT_DATA_API_BASE = "https://api.brightdata.com/datasets/v3";

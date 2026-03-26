export const LLM_MODELS = {
  chatgpt: {
    name: "ChatGPT",
    url: "https://chatgpt.com",
    color: "#10a37f",
  },
  perplexity: {
    name: "Perplexity",
    url: "https://www.perplexity.ai",
    color: "#20808d",
  },
  gemini: {
    name: "Gemini",
    url: "https://gemini.google.com",
    color: "#4285f4",
  },
  grok: {
    name: "Grok",
    url: "https://grok.com",
    color: "#1d9bf0",
  },
  copilot: {
    name: "Copilot",
    url: "https://copilot.microsoft.com",
    color: "#7b61ff",
  },
} as const;

export type ModelKey = keyof typeof LLM_MODELS;
export const MODEL_KEYS = Object.keys(LLM_MODELS) as ModelKey[];

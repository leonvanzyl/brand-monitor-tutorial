"use client";

import { useState } from "react";
import { MentionBadge } from "./MentionBadge";

interface ScanResult {
  id: string;
  model: string;
  prompt: string;
  status: string;
  answerText: string | null;
  mentioned: boolean | null;
  error: string | null;
}

const MODEL_DISPLAY: Record<string, { name: string; color: string }> = {
  chatgpt: { name: "ChatGPT", color: "#10a37f" },
  perplexity: { name: "Perplexity", color: "#20808d" },
  gemini: { name: "Gemini", color: "#4285f4" },
  grok: { name: "Grok", color: "#1d9bf0" },
  copilot: { name: "Copilot", color: "#7b61ff" },
  google_serp: { name: "Google SERP", color: "#ea4335" },
};

export function ScanResultsGrid({ results }: { results: ScanResult[] }) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Group by prompt
  const prompts = [...new Set(results.map((r) => r.prompt))];
  const models = [...new Set(results.map((r) => r.model))];

  // Summary stats
  const readyResults = results.filter((r) => r.status === "ready");
  const mentionedCount = readyResults.filter((r) => r.mentioned).length;

  return (
    <div className="space-y-6">
      {/* Summary bar */}
      <div className="flex gap-6 text-sm">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-success" />
          <span className="text-muted">
            Mentioned:{" "}
            <span className="text-foreground font-medium">
              {mentionedCount}/{readyResults.length}
            </span>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-muted animate-pulse-dot" />
          <span className="text-muted">
            Pending:{" "}
            <span className="text-foreground font-medium">
              {results.filter((r) => r.status === "pending").length}
            </span>
          </span>
        </div>
      </div>

      {/* Results by prompt */}
      {prompts.map((prompt) => (
        <div key={prompt} className="space-y-2">
          <h4 className="text-xs text-muted font-mono truncate">
            &quot;{prompt}&quot;
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2">
            {models.map((model) => {
              const result = results.find(
                (r) => r.prompt === prompt && r.model === model
              );
              if (!result) return null;
              const display = MODEL_DISPLAY[model] || {
                name: model,
                color: "#64748b",
              };
              const isExpanded = expandedId === result.id;

              return (
                <button
                  key={result.id}
                  onClick={() =>
                    setExpandedId(isExpanded ? null : result.id)
                  }
                  className="text-left rounded-lg border border-card-border bg-card p-3 hover:border-accent/30 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: display.color }}
                      />
                      <span className="text-xs font-medium">
                        {display.name}
                      </span>
                    </div>
                    <MentionBadge
                      status={result.status}
                      mentioned={result.mentioned}
                    />
                  </div>
                  {result.status === "ready" && result.answerText && (
                    <p
                      className={`text-xs text-muted leading-relaxed ${
                        isExpanded ? "" : "line-clamp-3"
                      }`}
                    >
                      {result.answerText}
                    </p>
                  )}
                  {result.status === "error" && result.error && (
                    <p className="text-xs text-danger/60 truncate">
                      {result.error}
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

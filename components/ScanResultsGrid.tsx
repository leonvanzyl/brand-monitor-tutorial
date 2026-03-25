"use client";

import { useState, useMemo, useCallback } from "react";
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

/** Split text into segments, highlighting brand mentions */
function highlightBrand(text: string, brand: string): React.ReactNode[] {
  if (!brand) return [text];
  const regex = new RegExp(`(${brand.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
  const parts = text.split(regex);
  return parts.map((part, i) =>
    regex.test(part) ? (
      <mark
        key={i}
        className="bg-accent/20 text-accent font-semibold px-0.5 rounded-sm"
      >
        {part}
      </mark>
    ) : (
      <span key={i}>{part}</span>
    )
  );
}

/** Format raw LLM answer text into readable paragraphs */
function formatAnswerText(text: string, brand: string): React.ReactNode {
  // Clean up common artifacts: collapse excessive whitespace but preserve structure
  let cleaned = text
    .replace(/\[\d+\]/g, "") // remove citation brackets like [1], [2]
    .replace(/\s{3,}/g, "\n\n") // collapse 3+ spaces into paragraph break
    .trim();

  // Split into paragraphs on double newlines or numbered list patterns
  const paragraphs = cleaned
    .split(/\n\n+/)
    .flatMap((p) =>
      // Also split on numbered list items like "1." or "2." at the start of a line
      p.split(/(?=^\d+\.\s)/m)
    )
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="space-y-2">
      {paragraphs.map((para, i) => {
        // Check if it looks like a numbered list item
        const numberedMatch = para.match(/^(\d+)\.\s+([\s\S]+)/);
        if (numberedMatch) {
          const [, num, content] = numberedMatch;
          // Try to extract a title (bold part before a dash or newline)
          const titleMatch = content.match(/^(.+?)(?:\s*[-—]\s*|\n)([\s\S]+)/);
          if (titleMatch) {
            const [, title, body] = titleMatch;
            return (
              <div key={i} className="pl-3 border-l-2 border-card-border">
                <div className="flex items-baseline gap-2 mb-0.5">
                  <span className="text-accent font-mono text-[10px] shrink-0">
                    {num}.
                  </span>
                  <span className="text-foreground font-medium text-xs">
                    {highlightBrand(title.trim(), brand)}
                  </span>
                </div>
                <p className="text-xs text-muted leading-relaxed pl-5">
                  {highlightBrand(body.trim(), brand)}
                </p>
              </div>
            );
          }
          return (
            <div key={i} className="pl-3 border-l-2 border-card-border">
              <div className="flex items-baseline gap-2">
                <span className="text-accent font-mono text-[10px] shrink-0">
                  {num}.
                </span>
                <p className="text-xs text-muted leading-relaxed">
                  {highlightBrand(content.trim(), brand)}
                </p>
              </div>
            </div>
          );
        }

        return (
          <p key={i} className="text-xs text-muted leading-relaxed">
            {highlightBrand(para, brand)}
          </p>
        );
      })}
    </div>
  );
}

export function ScanResultsGrid({
  results,
  brand,
}: {
  results: ScanResult[];
  brand: string;
}) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = useCallback(async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  }, []);

  // Group by prompt
  const prompts = useMemo(
    () => [...new Set(results.map((r) => r.prompt))],
    [results]
  );
  const models = useMemo(
    () => [...new Set(results.map((r) => r.model))],
    [results]
  );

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
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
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
                <div
                  key={result.id}
                  className={`rounded-lg border bg-card overflow-hidden transition-colors ${
                    result.mentioned
                      ? "border-success/20"
                      : result.status === "ready"
                        ? "border-danger/20"
                        : "border-card-border"
                  }`}
                >
                  {/* Card header */}
                  <button
                    onClick={() =>
                      setExpandedId(isExpanded ? null : result.id)
                    }
                    className="w-full flex items-center justify-between p-3 cursor-pointer hover:bg-surface/30 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: display.color }}
                      />
                      <span className="text-xs font-semibold">
                        {display.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MentionBadge
                        status={result.status}
                        mentioned={result.mentioned}
                      />
                      {result.status === "ready" && (
                        <svg
                          viewBox="0 0 24 24"
                          className={`w-3.5 h-3.5 text-muted transition-transform ${
                            isExpanded ? "rotate-180" : ""
                          }`}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          <path d="M6 9l6 6 6-6" />
                        </svg>
                      )}
                    </div>
                  </button>

                  {/* Expanded answer content */}
                  {result.status === "ready" &&
                    result.answerText &&
                    isExpanded && (
                      <div className="px-3 pb-3 border-t border-card-border pt-3">
                        <div className="flex justify-end mb-2">
                          <button
                            onClick={() => handleCopy(result.id, result.answerText!)}
                            className="text-[10px] px-2 py-1 rounded border border-card-border text-muted hover:text-accent hover:border-accent/30 transition-colors cursor-pointer flex items-center gap-1"
                          >
                            {copiedId === result.id ? (
                              <>
                                <svg viewBox="0 0 24 24" className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={2}>
                                  <path d="M20 6L9 17l-5-5" />
                                </svg>
                                Copied
                              </>
                            ) : (
                              <>
                                <svg viewBox="0 0 24 24" className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={2}>
                                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                                  <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
                                </svg>
                                Copy
                              </>
                            )}
                          </button>
                        </div>
                        <div className="max-h-96 overflow-y-auto">
                          {formatAnswerText(result.answerText, brand)}
                        </div>
                      </div>
                    )}

                  {/* Collapsed preview */}
                  {result.status === "ready" &&
                    result.answerText &&
                    !isExpanded && (
                      <div className="px-3 pb-3">
                        <p className="text-xs text-muted leading-relaxed line-clamp-2">
                          {highlightBrand(
                            result.answerText
                              .replace(/\[\d+\]/g, "")
                              .slice(0, 200),
                            brand
                          )}
                        </p>
                      </div>
                    )}

                  {result.status === "error" && result.error && (
                    <div className="px-3 pb-3">
                      <p className="text-xs text-danger/60 truncate">
                        {result.error}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

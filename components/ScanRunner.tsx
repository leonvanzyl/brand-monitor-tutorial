"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { ScanResultsGrid } from "./ScanResultsGrid";
const MODEL_KEYS = ["chatgpt", "perplexity", "gemini", "grok", "copilot"] as const;

interface ScanData {
  id: string;
  status: string;
  brand: string;
  createdAt: string;
  results: {
    id: string;
    model: string;
    prompt: string;
    status: string;
    answerText: string | null;
    mentioned: boolean | null;
    error: string | null;
  }[];
}

const MODEL_LABELS: Record<string, string> = {
  chatgpt: "ChatGPT",
  perplexity: "Perplexity",
  gemini: "Gemini",
  grok: "Grok",
  copilot: "Copilot",
};

export function ScanRunner({ projectId }: { projectId: string }) {
  const [selectedModels, setSelectedModels] = useState<string[]>([...MODEL_KEYS]);
  const [includeSerp, setIncludeSerp] = useState(true);
  const [isTriggering, setIsTriggering] = useState(false);
  const [scanData, setScanData] = useState<ScanData | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const pollScan = useCallback(async (scanId: string) => {
    try {
      const res = await fetch(`/api/scans/${scanId}`);
      if (!res.ok) return;
      const data: ScanData = await res.json();
      setScanData(data);

      if (data.status === "completed") {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
      }
    } catch {
      // Silently retry on next interval
    }
  }, []);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  async function handleTrigger() {
    if (selectedModels.length === 0) return;
    setIsTriggering(true);
    setScanData(null);

    try {
      const res = await fetch(`/api/projects/${projectId}/scans`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ models: selectedModels, includeSerp }),
      });

      if (!res.ok) {
        const err = await res.json();
        alert(err.error || "Failed to trigger scan");
        return;
      }

      const { scanId } = await res.json();

      // Start polling
      pollScan(scanId);
      intervalRef.current = setInterval(() => pollScan(scanId), 3000);
    } finally {
      setIsTriggering(false);
    }
  }

  function toggleModel(model: string) {
    setSelectedModels((prev) =>
      prev.includes(model)
        ? prev.filter((m) => m !== model)
        : [...prev, model]
    );
  }

  const isPolling = scanData?.status === "running" || scanData?.status === "partial";

  return (
    <div className="space-y-4">
      {/* Model selection */}
      <div className="flex flex-wrap gap-2">
        {MODEL_KEYS.map((key) => {
          const selected = selectedModels.includes(key);
          return (
            <button
              key={key}
              onClick={() => toggleModel(key)}
              disabled={isPolling || isTriggering}
              className={`text-xs px-3 py-1.5 rounded-full border transition-all cursor-pointer ${
                selected
                  ? "border-accent/50 bg-accent/10 text-accent"
                  : "border-card-border bg-card text-muted hover:border-accent/30"
              } disabled:opacity-50`}
            >
              {MODEL_LABELS[key] || key}
            </button>
          );
        })}
        <button
          onClick={() => setIncludeSerp(!includeSerp)}
          disabled={isPolling || isTriggering}
          className={`text-xs px-3 py-1.5 rounded-full border transition-all cursor-pointer ${
            includeSerp
              ? "border-red-500/30 bg-red-500/10 text-red-400"
              : "border-card-border bg-card text-muted hover:border-red-500/30"
          } disabled:opacity-50`}
        >
          Google SERP
        </button>
      </div>

      {/* Trigger button */}
      <button
        onClick={handleTrigger}
        disabled={isTriggering || isPolling || selectedModels.length === 0}
        className="bg-accent hover:bg-accent-dim text-white text-sm font-medium px-5 py-2.5 rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2 cursor-pointer"
      >
        {isTriggering ? (
          <>
            <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Triggering...
          </>
        ) : isPolling ? (
          <>
            <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Scanning...
          </>
        ) : (
          <>
            <svg
              viewBox="0 0 24 24"
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
            </svg>
            Run Scan
          </>
        )}
      </button>

      {/* Results */}
      {scanData && (
        <div className="mt-6 pt-6 border-t border-card-border">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold">Scan Results</h3>
            <span
              className={`text-xs px-2 py-0.5 rounded-full ${
                scanData.status === "completed"
                  ? "bg-success/10 text-success"
                  : "bg-accent/10 text-accent"
              }`}
            >
              {scanData.status}
            </span>
          </div>
          <ScanResultsGrid results={scanData.results} brand={scanData.brand} />
        </div>
      )}
    </div>
  );
}

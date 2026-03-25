"use client";

import { useState, useCallback } from "react";
import { ScanResultsGrid } from "./ScanResultsGrid";

interface Scan {
  id: string;
  status: string;
  createdAt: string;
}

interface ScanResult {
  id: string;
  model: string;
  prompt: string;
  status: string;
  answerText: string | null;
  mentioned: boolean | null;
  error: string | null;
}

interface ScanWithResults extends Scan {
  results: ScanResult[];
  brand: string;
}

export function ScanHistoryList({ scans }: { scans: Scan[] }) {
  const [expandedScanId, setExpandedScanId] = useState<string | null>(null);
  const [scanDetails, setScanDetails] = useState<Record<string, ScanWithResults>>({});

  const loadScanDetails = useCallback(async (scanId: string) => {
    if (scanDetails[scanId]) {
      setExpandedScanId(expandedScanId === scanId ? null : scanId);
      return;
    }

    try {
      const res = await fetch(`/api/scans/${scanId}`);
      if (!res.ok) return;
      const data: ScanWithResults = await res.json();
      setScanDetails((prev) => ({ ...prev, [scanId]: data }));
      setExpandedScanId(scanId);
    } catch {
      // Silently fail
    }
  }, [scanDetails, expandedScanId]);

  if (scans.length === 0) {
    return (
      <p className="text-sm text-muted/60 italic">
        No scans yet. Run your first scan above.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {scans.map((scan) => {
        const isExpanded = expandedScanId === scan.id;
        const details = scanDetails[scan.id];

        return (
          <div key={scan.id} className="border border-card-border rounded-lg overflow-hidden">
            <button
              onClick={() => loadScanDetails(scan.id)}
              className="w-full flex items-center justify-between px-4 py-3 text-sm hover:bg-surface/50 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <span
                  className={`w-2 h-2 rounded-full ${
                    scan.status === "completed"
                      ? "bg-success"
                      : scan.status === "running"
                        ? "bg-accent animate-pulse-dot"
                        : "bg-muted"
                  }`}
                />
                <span className="text-muted font-mono text-xs" suppressHydrationWarning>
                  {new Date(scan.createdAt).toLocaleString()}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`text-xs px-2 py-0.5 rounded-full ${
                    scan.status === "completed"
                      ? "bg-success/10 text-success"
                      : scan.status === "running"
                        ? "bg-accent/10 text-accent"
                        : "bg-muted/10 text-muted"
                  }`}
                >
                  {scan.status}
                </span>
                <svg
                  viewBox="0 0 24 24"
                  className={`w-4 h-4 text-muted transition-transform ${
                    isExpanded ? "rotate-180" : ""
                  }`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </div>
            </button>
            {isExpanded && details && (
              <div className="px-4 pb-4 border-t border-card-border pt-4">
                <ScanResultsGrid results={details.results} brand={details.brand} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export const dynamic = "force-dynamic";

import { NextRequest } from "next/server";
import {
  getScan,
  getResultsByScan,
  updateScanResult,
  updateScanStatus,
} from "@/lib/db/queries";
import { pollSnapshot, extractAnswerText, detectMention } from "@/lib/bright-data";

export async function GET(
  _req: NextRequest,
  ctx: RouteContext<"/api/scans/[scanId]">
) {
  const { scanId } = await ctx.params;
  const scan = getScan(scanId);
  if (!scan) {
    return Response.json({ error: "Scan not found" }, { status: 404 });
  }

  const results = getResultsByScan(scanId);

  // Poll pending results (skip "sync" and "error" — those already resolved)
  const pendingResults = results.filter(
    (r) => r.status === "pending" && r.snapshotId !== "sync" && r.snapshotId !== "error"
  );
  const pollPromises = pendingResults.map(async (result) => {
    try {
      const snapshot = await pollSnapshot(result.snapshotId);
      if (snapshot.status === "ready" && snapshot.data) {
        const answerText = extractAnswerText(snapshot.data);
        const mentioned = answerText
          ? detectMention(answerText, scan.brand)
          : null;

        updateScanResult(result.id, {
          status: "ready",
          answerText,
          mentioned,
        });
      }
    } catch (err) {
      updateScanResult(result.id, {
        status: "error",
        error: err instanceof Error ? err.message : String(err),
      });
    }
  });

  await Promise.allSettled(pollPromises);

  // Re-read results after polling
  const updatedResults = getResultsByScan(scanId);

  // Update scan status
  const allDone = updatedResults.every(
    (r) => r.status === "ready" || r.status === "error"
  );
  const someDone = updatedResults.some((r) => r.status === "ready");

  const newStatus = allDone
    ? "completed"
    : someDone
      ? "partial"
      : "running";

  if (scan.status !== newStatus) {
    updateScanStatus(scanId, newStatus);
  }

  return Response.json({
    ...scan,
    status: newStatus,
    results: updatedResults,
  });
}

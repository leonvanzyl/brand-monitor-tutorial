export const dynamic = "force-dynamic";

import { NextRequest } from "next/server";
import { getProject, getPromptsByProject, createScan, createScanResult, updateScanResult } from "@/lib/db/queries";
import { triggerScrape, triggerSerpScrape, extractAnswerText, detectMention } from "@/lib/bright-data";
import { MODEL_KEYS } from "@/lib/constants";
import type { ModelKey } from "@/lib/constants";

export async function POST(
  req: NextRequest,
  ctx: RouteContext<"/api/projects/[id]/scans">
) {
  const { id: projectId } = await ctx.params;
  const project = getProject(projectId);
  if (!project) {
    return Response.json({ error: "Project not found" }, { status: 404 });
  }

  const prompts = getPromptsByProject(projectId);
  if (prompts.length === 0) {
    return Response.json({ error: "No prompts configured" }, { status: 400 });
  }

  const body = await req.json().catch(() => ({}));
  const selectedModels: ModelKey[] = body.models ?? MODEL_KEYS;
  const includeSerp: boolean = body.includeSerp ?? true;

  const scanId = crypto.randomUUID();
  createScan({ id: scanId, projectId, brand: project.brand });

  // Trigger all model × prompt combinations in parallel
  const triggerPromises: Promise<void>[] = [];

  for (const prompt of prompts) {
    for (const model of selectedModels) {
      const resultId = crypto.randomUUID();
      triggerPromises.push(
        triggerScrape(model, prompt.text)
          .then((res) => {
            if (res.snapshot_id) {
              // Async — need to poll later
              createScanResult({
                id: resultId,
                scanId,
                model,
                prompt: prompt.text,
                snapshotId: res.snapshot_id,
              });
            } else if (res.immediateData) {
              // Sync — data came back immediately
              const answerText = extractAnswerText(res.immediateData);
              const mentioned = answerText ? detectMention(answerText, project.brand) : null;
              createScanResult({
                id: resultId,
                scanId,
                model,
                prompt: prompt.text,
                snapshotId: "sync",
              });
              updateScanResult(resultId, {
                status: "ready",
                answerText,
                mentioned,
              });
            }
          })
          .catch((err) => {
            createScanResult({
              id: resultId,
              scanId,
              model,
              prompt: prompt.text,
              snapshotId: "error",
            });
            updateScanResult(resultId, {
              status: "error",
              error: err instanceof Error ? err.message : String(err),
            });
          })
      );
    }

    // Optionally trigger SERP for each prompt
    if (includeSerp) {
      const serpResultId = crypto.randomUUID();
      triggerPromises.push(
        triggerSerpScrape(prompt.text)
          .then((res) => {
            if (res.snapshot_id) {
              createScanResult({
                id: serpResultId,
                scanId,
                model: "google_serp",
                prompt: prompt.text,
                snapshotId: res.snapshot_id,
              });
            } else if (res.immediateData) {
              const answerText = extractAnswerText(res.immediateData);
              const mentioned = answerText ? detectMention(answerText, project.brand) : null;
              createScanResult({
                id: serpResultId,
                scanId,
                model: "google_serp",
                prompt: prompt.text,
                snapshotId: "sync",
              });
              updateScanResult(serpResultId, {
                status: "ready",
                answerText,
                mentioned,
              });
            }
          })
          .catch((err) => {
            createScanResult({
              id: serpResultId,
              scanId,
              model: "google_serp",
              prompt: prompt.text,
              snapshotId: "error",
            });
            updateScanResult(serpResultId, {
              status: "error",
              error: err instanceof Error ? err.message : String(err),
            });
          })
      );
    }
  }

  await Promise.allSettled(triggerPromises);

  return Response.json({ scanId });
}

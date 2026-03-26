export const dynamic = "force-dynamic";

import { NextRequest } from "next/server";

export async function GET(
  _req: NextRequest,
  ctx: RouteContext<"/api/scans/[scanId]">
) {
  const { scanId } = await ctx.params;

  // TODO: Implement scan polling
  // 1. Look up the scan by ID
  // 2. Fetch all scan results for this scan
  // 3. Return the scan object with its results array

  return Response.json({ error: "Not implemented" }, { status: 501 });
}

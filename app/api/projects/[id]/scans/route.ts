export const dynamic = "force-dynamic";

import { NextRequest } from "next/server";

export async function POST(
  req: NextRequest,
  ctx: RouteContext<"/api/projects/[id]/scans">
) {
  const { id: projectId } = await ctx.params;

  // TODO: Implement scan triggering
  // 1. Validate the project exists and has prompts
  // 2. Create a scan record in the database
  // 3. For each prompt × model combination, trigger a Bright Data scrape
  // 4. Return the scanId so the client can poll for results

  return Response.json({ error: "Not implemented" }, { status: 501 });
}

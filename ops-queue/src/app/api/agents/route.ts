import { getDb } from "@/lib/db";
import { getAgents } from "@/lib/repository";
import { handleApiError } from "@/lib/api-error";

export const runtime = "nodejs";

export function GET() {
  try {
    const agents = getAgents(getDb());

    return Response.json(agents);
  } catch (error) {
    return handleApiError(error);
  }
}

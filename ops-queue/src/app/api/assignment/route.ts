import { getDb } from "@/lib/db";
import { runAssignment } from "@/lib/assignment-service";
import { handleApiError } from "@/lib/api-error";

export const runtime = "nodejs";

export function POST() {
  try {
    const result = runAssignment(getDb());

    return Response.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}

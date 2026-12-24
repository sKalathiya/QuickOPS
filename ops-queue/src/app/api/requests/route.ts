import { getDb } from "@/lib/db";
import { createRequestSchema, requestFiltersSchema } from "@/lib/validation";
import { getRequests, createRequest } from "@/lib/repository";
import { handleApiError } from "@/lib/api-error";

export const runtime = "nodejs";

export function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const result = requestFiltersSchema.safeParse({
    priority: searchParams.get("priority") ?? undefined,

    assignment: searchParams.get("assignment") ?? undefined,
  });

  if (!result.success) {
    return Response.json(
      {
        error: "Invalid request filters",
        details: result.error.issues,
      },
      { status: 400 },
    );
  }

  try {
    const requests = getRequests(getDb(), result.data);

    return Response.json(requests);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "Invalid JSON request body" },
      { status: 400 },
    );
  }

  const result = createRequestSchema.safeParse(body);

  if (!result.success) {
    return Response.json(
      {
        error: "Validation failed",
        details: result.error.issues,
      },
      { status: 400 },
    );
  }

  try {
    const newRequest = createRequest(getDb(), result.data);

    return Response.json(newRequest, {
      status: 201,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

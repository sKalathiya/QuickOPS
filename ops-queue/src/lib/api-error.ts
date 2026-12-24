export function handleApiError(error: unknown): Response {
  console.error(error);

  if (
    error instanceof Error &&
    "code" in error &&
    typeof error.code === "string" &&
    (error.code.startsWith("SQLITE_BUSY") ||
      error.code.startsWith("SQLITE_LOCKED"))
  ) {
    return Response.json(
      { error: "Database is busy. Please try again." },
      { status: 503 },
    );
  }

  return Response.json(
    { error: "An unexpected server error occurred." },
    { status: 500 },
  );
}

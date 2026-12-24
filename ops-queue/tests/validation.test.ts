import { describe, expect, it } from "vitest";

import {
  createRequestSchema,
  requestFiltersSchema,
} from "../src/lib/validation";

describe("Request validation", () => {
  const validRequest = {
    title: "Production API timeout",
    priority: 1,
    skill: "api",
    effortPoints: 3,
  };

  it("accepts valid request data", () => {
    const result = createRequestSchema.safeParse(validRequest);

    expect(result.success).toBe(true);
  });

  it.each([
    { title: "ab" },
    { title: "a".repeat(121) },
    { title: "   " },
    { priority: 0 },
    { priority: 4 },
    { priority: "1" },
    { skill: "invalid_skill" },
    { effortPoints: 0 },
    { effortPoints: 6 },
    { effortPoints: 1.5 },
    { assignedAgentId: "A1" },
  ])("rejects invalid input %j", (invalidFields) => {
    const result = createRequestSchema.safeParse({
      ...validRequest,
      ...invalidFields,
    });

    expect(result.success).toBe(false);
  });

  it("rejects missing required fields", () => {
    expect(createRequestSchema.safeParse({}).success).toBe(false);
  });

  it("accepts valid combined request filters", () => {
    const result = requestFiltersSchema.safeParse({
      priority: "1",
      assignment: "unassigned",
    });

    expect(result.success).toBe(true);
  });

  it("rejects invalid priority filters", () => {
    const result = requestFiltersSchema.safeParse({
      priority: "10",
    });

    expect(result.success).toBe(false);
  });
});

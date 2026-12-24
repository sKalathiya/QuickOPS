import { z } from "zod";
import { SKILLS } from "./types";

export const createRequestSchema = z.strictObject({
  title: z.string().trim().min(3).max(120),

  priority: z.literal([1, 2, 3]),

  skill: z.enum(SKILLS),

  effortPoints: z.number().int().min(1).max(5),
});

export type CreateRequestInput = z.infer<typeof createRequestSchema>;

export const requestFiltersSchema = z.object({
  priority: z.enum(["all", "1", "2", "3"]).optional(),

  assignment: z.enum(["all", "assigned", "unassigned"]).optional(),
});

export type RequestFilters = z.infer<typeof requestFiltersSchema>;

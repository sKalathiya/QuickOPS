export type PriorityFilter = "all" | "1" | "2" | "3";

export type AssignmentFilter = "all" | "assigned" | "unassigned";

export type QueueFilters = {
  priority: PriorityFilter;
  assignment: AssignmentFilter;
};

export const DEFAULT_FILTERS: QueueFilters = {
  priority: "all",
  assignment: "all",
};

export type AssignmentSummary = {
  assignedCount: number;
  unassignedIds: string[];
  unassigned: {
    requestId: string;
    reason: string;
  }[];
};

export const priorityLabels: Record<number, string> = {
  1: "High",
  2: "Medium",
  3: "Low",
};

export function getReasonLabel(reason: string | null) {
  switch (reason) {
    case "no_matching_skill":
      return "No matching skill";

    case "no_capacity":
      return "Insufficient capacity";

    case null:
      return "Pending assignment";

    default:
      return reason;
  }
}

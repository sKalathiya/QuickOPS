export const SKILLS = ["api", "ui", "data", "security"] as const;

export type Skill = (typeof SKILLS)[number];

export type Priority = 1 | 2 | 3;

export type UnassignedReason = "no_matching_skill" | "no_capacity";

export interface Agent {
  id: string;
  name: string;
  capacity: number;
  skills: Skill[];
}
export interface AvailableAgent extends Agent {
  remainingCapacity: number;
}

export interface QueueRequest {
  id: string;
  title: string;
  priority: Priority;
  skill: Skill;
  effortPoints: number;
  createdAt: string;
  assignedAgentId: string | null;
  unassignedReason: UnassignedReason | null;
}

export interface AssignmentDecision {
  requestId: string;
  assignedAgentId: string | null;
  unassignedReason: UnassignedReason | null;
}

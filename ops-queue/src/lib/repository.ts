import type Database from "better-sqlite3";
import { randomUUID } from "node:crypto";
import type { CreateRequestInput, RequestFilters } from "./validation";

import type {
  AvailableAgent,
  QueueRequest,
  AssignmentDecision,
  Skill,
} from "./types";

type AgentRow = Omit<AvailableAgent, "skills">;

type AgentSkillRow = {
  agentId: string;
  skill: Skill;
};

export function getAgents(db: Database.Database): AvailableAgent[] {
  const agents = db
    .prepare(
      `
    SELECT
      a.id,
      a.name,
      a.capacity,
      a.capacity - COALESCE(SUM(r.effortPoints), 0)
        AS remainingCapacity
    FROM agents a
    LEFT JOIN requests r
      ON a.id = r.assignedAgentId
    GROUP BY a.id, a.name, a.capacity
    ORDER BY a.id ASC
  `,
    )
    .all() as AgentRow[];

  const skills = db
    .prepare(
      `
    SELECT agentId, skill
    FROM agent_skills
    ORDER BY agentId, skill
  `,
    )
    .all() as AgentSkillRow[];

  return agents.map((agent) => ({
    ...agent,
    skills: skills
      .filter((skill) => skill.agentId === agent.id)
      .map((skill) => skill.skill),
  }));
}

export function getRequests(
  db: Database.Database,
  filters: RequestFilters = {},
): QueueRequest[] {
  const conditions: string[] = [];
  const parameters: number[] = [];

  if (filters.priority && filters.priority !== "all") {
    conditions.push("priority = ?");
    parameters.push(Number(filters.priority));
  }

  if (filters.assignment === "assigned") {
    conditions.push("assignedAgentId IS NOT NULL");
  }

  if (filters.assignment === "unassigned") {
    conditions.push("assignedAgentId IS NULL");
  }

  let query = "SELECT * FROM requests";

  if (conditions.length > 0) {
    query += ` WHERE ${conditions.join(" AND ")}`;
  }

  query += " ORDER BY priority ASC, createdAt ASC, id ASC";

  return db.prepare(query).all(...parameters) as QueueRequest[];
}

export function getUnassignedRequests(db: Database.Database): QueueRequest[] {
  return db
    .prepare(
      `
    SELECT *
    FROM requests
    WHERE assignedAgentId IS NULL
  `,
    )
    .all() as QueueRequest[];
}

export function saveAssignmentDecisions(
  db: Database.Database,
  decisions: AssignmentDecision[],
): void {
  const statement = db.prepare(`
    UPDATE requests
    SET assignedAgentId = ?,
        unassignedReason = ?
    WHERE id = ?
      AND assignedAgentId IS NULL
  `);

  for (const decision of decisions) {
    const result = statement.run(
      decision.assignedAgentId,
      decision.unassignedReason,
      decision.requestId,
    );

    if (result.changes !== 1) {
      throw new Error(`Could not update request ${decision.requestId}`);
    }
  }
}

export function createRequest(
  db: Database.Database,
  input: CreateRequestInput,
): QueueRequest {
  const request: QueueRequest = {
    ...input,
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    assignedAgentId: null,
    unassignedReason: null,
  };

  db.prepare(
    `
    INSERT INTO requests (
      id,
      title,
      priority,
      skill,
      effortPoints,
      createdAt
    )
    VALUES (?, ?, ?, ?, ?, ?)
  `,
  ).run(
    request.id,
    request.title,
    request.priority,
    request.skill,
    request.effortPoints,
    request.createdAt,
  );

  return request;
}

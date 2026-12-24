import type Database from "better-sqlite3";

import { assignRequests } from "./assignment";

import {
  getAgents,
  getUnassignedRequests,
  saveAssignmentDecisions,
} from "./repository";

export function runAssignment(db: Database.Database) {
  const transaction = db.transaction(() => {
    const agents = getAgents(db);

    const requests = getUnassignedRequests(db);

    const decisions = assignRequests(agents, requests);

    saveAssignmentDecisions(db, decisions);

    const assigned = decisions.filter(
      (decision) => decision.assignedAgentId !== null,
    );

    const unassigned = decisions.filter(
      (decision) => decision.assignedAgentId === null,
    );

    return {
      assignedCount: assigned.length,

      unassignedIds: unassigned.map((decision) => decision.requestId),

      unassigned: unassigned.map((decision) => ({
        requestId: decision.requestId,
        reason: decision.unassignedReason,
      })),
    };
  });

  return transaction.immediate();
}

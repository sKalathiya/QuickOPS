import type { AvailableAgent, QueueRequest, AssignmentDecision } from "./types";

function compareStrings(a: string, b: string): number {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

export function assignRequests(
  agents: AvailableAgent[],
  unassignedRequests: QueueRequest[],
): AssignmentDecision[] {
  const workingAgents = agents.map((agent) => ({
    ...agent,
  }));
  const pendingRequests = [...unassignedRequests].sort(
    (a, b) =>
      a.priority - b.priority ||
      compareStrings(a.createdAt, b.createdAt) ||
      compareStrings(a.id, b.id),
  );

  const decisions: AssignmentDecision[] = [];

  // 4. Process requests sequentially
  for (const request of pendingRequests) {
    const matchingAgents = workingAgents.filter((agent) =>
      agent.skills.includes(request.skill),
    );
    if (matchingAgents.length === 0) {
      decisions.push({
        requestId: request.id,
        assignedAgentId: null,
        unassignedReason: "no_matching_skill",
      });

      continue;
    }

    let bestAgent: AvailableAgent | undefined;

    for (const agent of matchingAgents) {
      if (agent.remainingCapacity < request.effortPoints) {
        continue;
      }

      if (
        !bestAgent ||
        agent.remainingCapacity > bestAgent.remainingCapacity ||
        (agent.remainingCapacity === bestAgent.remainingCapacity &&
          agent.id < bestAgent.id)
      ) {
        bestAgent = agent;
      }
    }

    if (!bestAgent) {
      decisions.push({
        requestId: request.id,
        assignedAgentId: null,
        unassignedReason: "no_capacity",
      });

      continue;
    }

    bestAgent.remainingCapacity -= request.effortPoints;

    decisions.push({
      requestId: request.id,
      assignedAgentId: bestAgent.id,
      unassignedReason: null,
    });
  }

  return decisions;
}

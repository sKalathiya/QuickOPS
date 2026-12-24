import { describe, expect, it } from "vitest";

import { assignRequests } from "../src/lib/assignment";

import type { AvailableAgent, QueueRequest } from "../src/lib/types";

function makeAgent(overrides: Partial<AvailableAgent> = {}): AvailableAgent {
  return {
    id: "A1",
    name: "Test Agent",
    capacity: 4,
    remainingCapacity: 4,
    skills: ["api"],
    ...overrides,
  };
}

function makeRequest(overrides: Partial<QueueRequest> = {}): QueueRequest {
  return {
    id: "R1",
    title: "Test request",
    priority: 1,
    skill: "api",
    effortPoints: 2,
    createdAt: "2026-11-10T09:00:00.000Z",
    assignedAgentId: null,
    unassignedReason: null,
    ...overrides,
  };
}

describe("Assignment algorithm", () => {
  it("returns no_matching_skill when no agent has the required skill", () => {
    const agents = [makeAgent({ skills: ["api"] })];

    const requests = [makeRequest({ skill: "security" })];

    const result = assignRequests(agents, requests);

    expect(result[0]).toEqual({
      requestId: "R1",
      assignedAgentId: null,
      unassignedReason: "no_matching_skill",
    });
  });

  it("returns no_capacity when matching agents have insufficient capacity", () => {
    const agents = [makeAgent({ remainingCapacity: 1 })];

    const requests = [makeRequest({ effortPoints: 2 })];

    const result = assignRequests(agents, requests);

    expect(result[0]).toEqual({
      requestId: "R1",
      assignedAgentId: null,
      unassignedReason: "no_capacity",
    });
  });

  it("returns no_capacity when a matching agent has zero capacity", () => {
    const agents = [makeAgent({ remainingCapacity: 0 })];

    const result = assignRequests(agents, [makeRequest()]);

    expect(result[0].assignedAgentId).toBeNull();

    expect(result[0].unassignedReason).toBe("no_capacity");
  });

  it("selects the agent with the most remaining capacity", () => {
    const agents = [
      makeAgent({
        id: "A1",
        remainingCapacity: 2,
      }),
      makeAgent({
        id: "A2",
        remainingCapacity: 4,
      }),
    ];

    const result = assignRequests(agents, [makeRequest()]);

    expect(result[0].assignedAgentId).toBe("A2");
  });

  it("chooses the lowest agent ID when capacities are equal", () => {
    const agents = [makeAgent({ id: "A2" }), makeAgent({ id: "A1" })];

    const result = assignRequests(agents, [makeRequest()]);

    expect(result[0].assignedAgentId).toBe("A1");
  });

  it("sorts requests by priority, createdAt and request ID", () => {
    const agents = [
      makeAgent({
        capacity: 2,
        remainingCapacity: 2,
      }),
    ];

    const requests = [
      makeRequest({
        id: "R4",
        priority: 2,
      }),
      makeRequest({
        id: "R3",
        createdAt: "2026-11-10T10:00:00.000Z",
      }),
      makeRequest({ id: "R2" }),
      makeRequest({ id: "R1" }),
    ];

    const result = assignRequests(agents, requests);

    expect(result.map((item) => item.requestId)).toEqual([
      "R1",
      "R2",
      "R3",
      "R4",
    ]);

    expect(result[0].assignedAgentId).toBe("A1");

    expect(result[1].unassignedReason).toBe("no_capacity");
  });

  it("shares capacity across different agent skills", () => {
    const agents = [
      makeAgent({
        skills: ["api", "data"],
        remainingCapacity: 4,
      }),
    ];

    const requests = [
      makeRequest({
        id: "R1",
        skill: "api",
        effortPoints: 3,
      }),
      makeRequest({
        id: "R2",
        skill: "data",
        effortPoints: 2,
      }),
    ];

    const result = assignRequests(agents, requests);

    expect(result[0].assignedAgentId).toBe("A1");

    expect(result[1].assignedAgentId).toBeNull();

    expect(result[1].unassignedReason).toBe("no_capacity");
  });

  it("does not modify the original agent object", () => {
    const agents = [makeAgent()];

    assignRequests(agents, [makeRequest()]);

    expect(agents[0].remainingCapacity).toBe(4);
  });
});

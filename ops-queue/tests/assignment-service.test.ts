import { describe, it, expect, beforeEach, afterEach } from "vitest";

import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

import { seedDatabase } from "../src/lib/seed";
import { runAssignment } from "../src/lib/assignment-service";
import { getRequests } from "../src/lib/repository";

describe("Assignment service", () => {
  let db: Database.Database;

  beforeEach(() => {
    db = new Database(":memory:");

    db.pragma("foreign_keys = ON");

    const schema = fs.readFileSync(
      path.join(process.cwd(), "src", "lib", "schema.sql"),
      "utf8",
    );

    db.exec(schema);

    seedDatabase(db);
  });

  afterEach(() => {
    db.close();
  });

  it("produces the expected assignments for the supplied seed", () => {
    const result = runAssignment(db);

    expect(result.assignedCount).toBe(6);

    expect(result.unassignedIds).toEqual(["R105", "R106", "R108"]);

    const requests = getRequests(db);

    const assignments = Object.fromEntries(
      requests.map((request) => [request.id, request.assignedAgentId]),
    );

    expect(assignments).toEqual({
      R101: "A2",
      R102: "A1",
      R103: "A3",
      R104: "A2",
      R105: null,
      R106: null,
      R107: "A1",
      R108: null,
      R109: "A2",
    });
  });

  it("produces no state changes when assignment runs twice", () => {
    const firstRun = runAssignment(db);

    expect(firstRun.assignedCount).toBe(6);

    const stateBefore = getRequests(db);

    const secondRun = runAssignment(db);

    const stateAfter = getRequests(db);

    expect(secondRun.assignedCount).toBe(0);

    expect(secondRun.unassignedIds).toEqual(firstRun.unassignedIds);

    expect(stateAfter).toEqual(stateBefore);
  });

  it("does not overwrite assignments when seeding again", () => {
    runAssignment(db);

    const stateBefore = getRequests(db);

    seedDatabase(db);

    expect(getRequests(db)).toEqual(stateBefore);
  });

  it("combines priority and assignment filters correctly", () => {
    runAssignment(db);

    const result = getRequests(db, {
      priority: "1",
      assignment: "unassigned",
    });

    expect(result.map((request) => request.id)).toEqual(["R105"]);
  });
});

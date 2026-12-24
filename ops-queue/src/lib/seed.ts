import fs from "node:fs";
import path from "node:path";
import type Database from "better-sqlite3";

type SeedAgent = {
  id: string;
  name: string;
  capacity: number;
  skills: string[];
};

type SeedRequest = {
  id: string;
  title: string;
  priority: number;
  skill: string;
  effortPoints: number;
  createdAt: string;
};

type SeedData = {
  agents: SeedAgent[];
  requests: SeedRequest[];
};

export function seedDatabase(db: Database.Database): void {
  const seedPath = path.join(process.cwd(), "data", "seed.json");

  const seedData = JSON.parse(fs.readFileSync(seedPath, "utf8")) as SeedData;

  const insertAgent = db.prepare(`
    INSERT INTO agents (id, name, capacity)
    VALUES (?, ?, ?)
    ON CONFLICT(id) DO NOTHING
  `);

  const insertSkill = db.prepare(`
    INSERT INTO agent_skills (agentId, skill)
    VALUES (?, ?)
    ON CONFLICT(agentId, skill) DO NOTHING
  `);

  const insertRequest = db.prepare(`
    INSERT INTO requests (
      id, title, priority, skill,
      effortPoints, createdAt
    )
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO NOTHING
  `);

  for (const agent of seedData.agents) {
    insertAgent.run(agent.id, agent.name, agent.capacity);

    for (const skill of agent.skills) {
      insertSkill.run(agent.id, skill);
    }
  }

  for (const request of seedData.requests) {
    insertRequest.run(
      request.id,
      request.title,
      request.priority,
      request.skill,
      request.effortPoints,
      new Date(request.createdAt).toISOString(),
    );
  }
}

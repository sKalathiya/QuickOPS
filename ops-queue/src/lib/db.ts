import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { seedDatabase } from "./seed";

const databaseGlobal = globalThis as typeof globalThis & {
  opsQueueDb?: Database.Database;
};

export function getDb(): Database.Database {
  if (databaseGlobal.opsQueueDb?.open) {
    return databaseGlobal.opsQueueDb;
  }

  const dataDirectory = path.join(process.cwd(), "data");

  fs.mkdirSync(dataDirectory, { recursive: true });

  const databasePath = path.join(dataDirectory, "ops-queue.db");

  const db = new Database(databasePath, {
    timeout: 5000,
  });

  try {
    db.pragma("foreign_keys = ON");

    const schema = fs.readFileSync(
      path.join(process.cwd(), "src", "lib", "schema.sql"),
      "utf8",
    );

    db.transaction(() => {
      db.exec(schema);
      seedDatabase(db);
    }).immediate();

    databaseGlobal.opsQueueDb = db;

    return db;
  } catch (error) {
    db.close();
    throw error;
  }
}

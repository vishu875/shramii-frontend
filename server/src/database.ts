import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import type { Database } from "./types.js";

const databaseUrl = new URL("../data/db.json", import.meta.url);

export async function readDatabase(): Promise<Database> {
  const contents = await readFile(fileURLToPath(databaseUrl), "utf8");
  return JSON.parse(contents) as Database;
}

export async function writeDatabase(database: Database): Promise<void> {
  await writeFile(fileURLToPath(databaseUrl), `${JSON.stringify(database, null, 2)}\n`, "utf8");
}

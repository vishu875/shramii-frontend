import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import type { Database } from "./types.js";

const databaseUrl = new URL("../data/db.json", import.meta.url);

export async function readDatabase(): Promise<Database> {
  const contents = await readFile(fileURLToPath(databaseUrl), "utf8");
  return JSON.parse(contents) as Database;
}

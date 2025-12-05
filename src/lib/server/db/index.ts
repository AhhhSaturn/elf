import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { env } from "$env/dynamic/private";
import * as schema from "./schema";

if (!env.DATABASE_URL) throw new Error("DATABASE_URL is not set");

const pool = new Pool({
  connectionString: Bun.env.DATABASE_URL,
  max: 1,
});

export const db = drizzle(pool, { schema });

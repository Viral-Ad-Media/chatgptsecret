/**
 * Applies the SQL migrations in ./drizzle to DATABASE_URL.
 * Safe to re-run: Drizzle records applied migrations in drizzle.__drizzle_migrations.
 *
 *   npm run db:migrate
 *
 * Runs on every Vercel build (see the vercel-build script) so the schema
 * always matches the deployed code.
 */
import { config } from "dotenv";
config({ path: ".env.local" });
config();

import { neon } from "@neondatabase/serverless";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-http";
import { migrate as migrateNeon } from "drizzle-orm/neon-http/migrator";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import { migrate as migratePg } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";

const migrationsFolder = "./drizzle";

async function main() {
  // Prefer the direct (unpooled) connection for DDL when the Neon integration provides it.
  const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set; cannot run migrations.");

  const host = new URL(url).hostname;
  if (host === "localhost" || host === "127.0.0.1") {
    const pool = new Pool({ connectionString: url });
    try {
      await migratePg(drizzlePg(pool), { migrationsFolder });
    } finally {
      await pool.end();
    }
  } else {
    await migrateNeon(drizzleNeon(neon(url)), { migrationsFolder });
  }
  console.log("migrations: up to date");
}

main().then(
  () => process.exit(0),
  (err) => {
    console.error(err);
    process.exit(1);
  },
);

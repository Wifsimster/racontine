import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { config } from "../config.js";
import { describeError } from "../log.js";

const MIGRATION_LOCK = 7_226_683;

const migrationClient = postgres(config.databaseUrl, { max: 1 });

try {
  await migrationClient`select pg_advisory_lock(${MIGRATION_LOCK})`;
  await migrate(drizzle(migrationClient), { migrationsFolder: "./drizzle" });
  console.log("Migrations appliquées.");
} catch (err) {
  console.error("Échec des migrations :", describeError(err));
  process.exit(1);
} finally {
  await migrationClient.end();
}

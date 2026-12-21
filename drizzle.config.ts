import "dotenv/config";
import { defineConfig } from "drizzle-kit";

// Drizzle Kit needs a URL in its config even for offline schema generation.
// The placeholder is never used to connect; "db:migrate" needs the real DATABASE_URL.
export default defineConfig({
  schema: "./src/lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL || "postgresql://placeholder:placeholder@localhost:5432/placeholder",
  },
  strict: true,
  verbose: true,
});

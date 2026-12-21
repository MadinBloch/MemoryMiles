import { z } from "zod";

const optionalText = z.preprocess(
  (value) => value === "" ? undefined : value,
  z.string().optional(),
);

const envSchema = z.object({
  APP_URL: z.string().url().default("http://localhost:3000"),
  AUTH_SECRET: z.preprocess((value) => value === "" ? undefined : value, z.string().min(32).optional()),
  ADMIN_EMAIL: z.preprocess((value) => value === "" ? undefined : value, z.string().email().optional()),
  ADMIN_PASSWORD_HASH: optionalText,
  DATABASE_URL: optionalText,
  R2_ACCOUNT_ID: optionalText,
  R2_ACCESS_KEY_ID: optionalText,
  R2_SECRET_ACCESS_KEY: optionalText,
  R2_BUCKET_NAME: z.string().default("memory-miles"),
  R2_ENDPOINT: z.preprocess((value) => value === "" ? undefined : value, z.string().url().optional()),
  R2_PRESIGN_TTL_SECONDS: z.coerce.number().int().min(60).max(3600).default(300),
  R2_MAX_FILE_SIZE_MB: z.coerce.number().int().min(1).max(5000).default(500),
});

export const env = envSchema.parse(process.env);

export function isDatabaseConfigured() {
  return Boolean(env.DATABASE_URL);
}

export function isStorageConfigured() {
  return Boolean(env.R2_ACCOUNT_ID && env.R2_ACCESS_KEY_ID && env.R2_SECRET_ACCESS_KEY && env.R2_BUCKET_NAME && env.R2_ENDPOINT);
}

export function isAuthConfigured() {
  return Boolean(env.AUTH_SECRET && env.ADMIN_EMAIL && env.ADMIN_PASSWORD_HASH);
}

import "server-only";
import { compare } from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { env, isAuthConfigured } from "@/lib/env";

const COOKIE_NAME = "memorymiles_session";
const SESSION_SECONDS = 60 * 60 * 24 * 7;

function secretKey() {
  if (!env.AUTH_SECRET) throw new Error("AUTH_SECRET is not configured.");
  return new TextEncoder().encode(env.AUTH_SECRET);
}

export async function verifyCredentials(email: string, password: string) {
  if (!isAuthConfigured()) {
    throw new Error("Admin authentication is not configured. Set ADMIN_EMAIL, ADMIN_PASSWORD_HASH and AUTH_SECRET.");
  }
  if (email.trim().toLowerCase() !== env.ADMIN_EMAIL!.toLowerCase()) return false;
  return compare(password, env.ADMIN_PASSWORD_HASH!);
}

export async function createSession() {
  const token = await new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(env.ADMIN_EMAIL!)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_SECONDS}s`)
    .sign(secretKey());

  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
}

export async function destroySession() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export async function getSession() {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token || !env.AUTH_SECRET) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey(), {
      algorithms: ["HS256"],
    });
    if (payload.role !== "admin" || payload.sub !== env.ADMIN_EMAIL) return null;
    return { email: payload.sub };
  } catch {
    return null;
  }
}

export async function requireAdmin() {
  const session = await getSession();
  if (!session) throw new Error("UNAUTHORIZED");
  return session;
}

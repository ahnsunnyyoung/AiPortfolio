import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { pool } from "./db.js";

const COOKIE_NAME = "admin_session";
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

function getConfiguredPassword(): string | undefined {
  return process.env.ADMIN_PASSWORD;
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function authenticateAdmin(password: string): Promise<string | null> {
  const configuredPassword = getConfiguredPassword();
  if (!configuredPassword) return null;

  const provided = Buffer.from(password);
  const expected = Buffer.from(configuredPassword);
  if (provided.length !== expected.length || !timingSafeEqual(provided, expected)) {
    return null;
  }

  const token = randomBytes(32).toString("hex");
  await pool.query("DELETE FROM admin_sessions WHERE expires_at <= now()");
  await pool.query(
    "INSERT INTO admin_sessions (token_hash, expires_at) VALUES ($1, now() + $2 * interval '1 millisecond')",
    [hashToken(token), SESSION_TTL_MS],
  );
  return token;
}

export function setAdminCookie(res: Response, token: string): void {
  const secure = process.env.NODE_ENV === "production";
  const secureFlag = secure ? "; Secure" : "";
  res.setHeader(
    "Set-Cookie",
    `${COOKIE_NAME}=${token}; Max-Age=${SESSION_TTL_MS / 1000}; HttpOnly; SameSite=Lax${secureFlag}; Path=/`,
  );
}

export function clearAdminCookie(res: Response): void {
  res.setHeader("Set-Cookie", `${COOKIE_NAME}=; Max-Age=0; HttpOnly; SameSite=Lax; Path=/`);
}

function getAdminToken(req: Request): string | undefined {
  const cookieHeader = req.headers.cookie || "";
  const cookie = cookieHeader
    .split(";")
    .map(value => value.trim())
    .find(value => value.startsWith(`${COOKIE_NAME}=`));
  return cookie?.slice(COOKIE_NAME.length + 1);
}

export async function logoutAdmin(req: Request): Promise<void> {
  const token = getAdminToken(req);
  if (token) {
    await pool.query("DELETE FROM admin_sessions WHERE token_hash = $1", [hashToken(token)]);
  }
}

export async function requireAdmin(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const token = getAdminToken(req);
    if (token) {
      const result = await pool.query(
        "SELECT 1 FROM admin_sessions WHERE token_hash = $1 AND expires_at > now()",
        [hashToken(token)],
      );
      if (result.rowCount) {
        next();
        return;
      }
    }
    res.status(401).json({ error: "Admin authentication required" });
  } catch (error) {
    next(error);
  }
}

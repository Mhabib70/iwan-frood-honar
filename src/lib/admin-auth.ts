import { cookies } from "next/headers";
import crypto from "node:crypto";

/* اجازهٔ ورود سادهٔ پنل مدیریتی: توکن امضاشدهٔ HMAC در کوکی HttpOnly */

export const ADMIN_COOKIE = "ifh_admin";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // یک هفته

function secret(): string {
  return process.env.ADMIN_SESSION_SECRET || "iwan-frood-honar-dev-secret";
}

function sign(payload: string): string {
  return crypto.createHmac("sha256", secret()).update(payload).digest("hex");
}

export function createSessionToken(): string {
  const payload = String(Date.now() + SESSION_TTL_MS);
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token: string | undefined | null): boolean {
  if (!token) return false;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return false;
  const expected = Buffer.from(sign(payload), "hex");
  const actual = Buffer.from(sig, "hex");
  if (expected.length !== actual.length) return false;
  if (!crypto.timingSafeEqual(expected, actual)) return false;
  const exp = Number(payload);
  return Number.isFinite(exp) && exp > Date.now();
}

export function checkPassword(pw: unknown): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || typeof pw !== "string") return false;
  const a = Buffer.from(pw);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/** بررسی نشست در کامپوننت‌های سرور و مسیرهای API */
export async function isAdminAuthed(): Promise<boolean> {
  const store = await cookies();
  return verifySessionToken(store.get(ADMIN_COOKIE)?.value);
}

export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  maxAge: SESSION_TTL_MS / 1000,
};

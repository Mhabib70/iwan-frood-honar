import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE,
  SESSION_COOKIE_OPTIONS,
  checkPassword,
  createSessionToken,
} from "@/lib/admin-auth";

export async function POST(req: NextRequest) {
  let password: unknown = null;
  try {
    password = (await req.json())?.password;
  } catch {
    /* بدنه نامعتبر */
  }
  if (!checkPassword(password)) {
    return NextResponse.json({ error: "رمز عبور نادرست است." }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, createSessionToken(), SESSION_COOKIE_OPTIONS);
  return res;
}

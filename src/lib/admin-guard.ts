import { NextResponse } from "next/server";
import { isAdminAuthed } from "./admin-auth";

/** برای مسیرهای API مدیریتی: null یعنی مجاز، وگرنه پاسخ ۴۰۱ */
export async function requireAdmin(): Promise<NextResponse | null> {
  if (await isAdminAuthed()) return null;
  return NextResponse.json({ error: "دسترسی مجاز نیست. دوباره وارد شوید." }, { status: 401 });
}

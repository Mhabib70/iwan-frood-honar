import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-guard";
import { cleanStr } from "@/lib/admin-data";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  const rows = await db.interview.findMany({
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
  });
  return NextResponse.json({ interviews: rows });
}

export async function POST(req: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "بدنهٔ درخواست نامعتبر است." }, { status: 400 });
  }
  const title = cleanStr(body.title, 120);
  if (!title) {
    return NextResponse.json({ error: "عنوان گفت‌وگو لازم است." }, { status: 400 });
  }
  const created = await db.interview.create({
    data: {
      title,
      artist: cleanStr(body.artist, 80),
      summary: cleanStr(body.summary, 500),
      published: body.published === true,
      order: Number.isFinite(Number(body.order)) ? Number(body.order) : 0,
    },
  });
  return NextResponse.json({ ok: true, interview: created });
}

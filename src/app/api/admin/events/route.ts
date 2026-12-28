import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-guard";
import { EVENT_TYPES, cleanStr } from "@/lib/admin-data";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  const rows = await db.eventPost.findMany({
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ events: rows });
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
  const title = cleanStr(body.title, 160);
  const excerpt = cleanStr(body.excerpt, 800);
  const type = cleanStr(body.type, 40);
  if (!title) {
    return NextResponse.json({ error: "عنوان رویداد لازم است." }, { status: 400 });
  }
  if (!(EVENT_TYPES as readonly string[]).includes(type)) {
    return NextResponse.json({ error: "نوع رویداد نامعتبر است." }, { status: 400 });
  }
  const created = await db.eventPost.create({
    data: {
      type,
      title,
      excerpt,
      published: body.published !== false,
      order: Number.isFinite(Number(body.order)) ? Number(body.order) : 0,
    },
  });
  return NextResponse.json({ ok: true, event: created });
}

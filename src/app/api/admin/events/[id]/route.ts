import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-guard";
import { EVENT_TYPES, cleanStr } from "@/lib/admin-data";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(req: NextRequest, { params }: Ctx) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await params;
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "بدنهٔ درخواست نامعتبر است." }, { status: 400 });
  }
  const title = cleanStr(body.title, 160);
  const type = cleanStr(body.type, 40);
  if (!title) {
    return NextResponse.json({ error: "عنوان رویداد لازم است." }, { status: 400 });
  }
  if (!(EVENT_TYPES as readonly string[]).includes(type)) {
    return NextResponse.json({ error: "نوع رویداد نامعتبر است." }, { status: 400 });
  }
  try {
    const updated = await db.eventPost.update({
      where: { id },
      data: {
        type,
        title,
        excerpt: cleanStr(body.excerpt, 800),
        published: body.published !== false,
        order: Number.isFinite(Number(body.order)) ? Number(body.order) : 0,
      },
    });
    return NextResponse.json({ ok: true, event: updated });
  } catch {
    return NextResponse.json({ error: "رویداد یافت نشد." }, { status: 404 });
  }
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await params;
  try {
    await db.eventPost.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "رویداد یافت نشد." }, { status: 404 });
  }
}

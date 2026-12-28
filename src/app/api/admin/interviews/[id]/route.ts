import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-guard";
import { cleanStr } from "@/lib/admin-data";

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
  const title = cleanStr(body.title, 120);
  if (!title) {
    return NextResponse.json({ error: "عنوان گفت‌وگو لازم است." }, { status: 400 });
  }
  try {
    const updated = await db.interview.update({
      where: { id },
      data: {
        title,
        artist: cleanStr(body.artist, 80),
        summary: cleanStr(body.summary, 500),
        published: body.published === true,
        order: Number.isFinite(Number(body.order)) ? Number(body.order) : 0,
      },
    });
    return NextResponse.json({ ok: true, interview: updated });
  } catch {
    return NextResponse.json({ error: "گفت‌وگو یافت نشد." }, { status: 404 });
  }
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await params;
  try {
    await db.interview.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "گفت‌وگو یافت نشد." }, { status: 404 });
  }
}

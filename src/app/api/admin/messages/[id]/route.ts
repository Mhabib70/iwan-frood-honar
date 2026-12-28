import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-guard";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, { params }: Ctx) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await params;
  let read = true;
  try {
    read = (await req.json())?.read !== false;
  } catch {
    /* پیش‌فرض: خوانده‌شده */
  }
  try {
    const updated = await db.contactMessage.update({ where: { id }, data: { read } });
    return NextResponse.json({ ok: true, message: updated });
  } catch {
    return NextResponse.json({ error: "پیام یافت نشد." }, { status: 404 });
  }
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id } = await params;
  try {
    await db.contactMessage.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "پیام یافت نشد." }, { status: 404 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-guard";
import { CHANNEL_KEYS, CHANNEL_LABELS, cleanStr } from "@/lib/admin-data";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  const rows = await db.contactChannel.findMany();
  const channels = CHANNEL_KEYS.map((key) => {
    const row = rows.find((r) => r.key === key);
    return { key, label: row?.label ?? CHANNEL_LABELS[key], value: row?.value ?? "" };
  });
  return NextResponse.json({ channels });
}

export async function PUT(req: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;
  let values: Record<string, unknown>;
  try {
    values = (await req.json())?.values ?? {};
  } catch {
    return NextResponse.json({ error: "بدنهٔ درخواست نامعتبر است." }, { status: 400 });
  }
  for (const key of CHANNEL_KEYS) {
    if (!(key in values)) continue;
    const value = cleanStr(values[key], 300);
    await db.contactChannel.upsert({
      where: { key },
      update: { value },
      create: { key, label: CHANNEL_LABELS[key], value },
    });
  }
  return NextResponse.json({ ok: true });
}

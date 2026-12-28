import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-guard";
import { ACTIVITY_SLUGS, cleanStr } from "@/lib/admin-data";

type Ctx = { params: Promise<{ slug: string }> };

export async function PUT(req: NextRequest, { params }: Ctx) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { slug } = await params;
  if (!(ACTIVITY_SLUGS as readonly string[]).includes(slug)) {
    return NextResponse.json({ error: "بخش فعالیت یافت نشد." }, { status: 404 });
  }
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "بدنهٔ درخواست نامعتبر است." }, { status: 400 });
  }
  const paragraphsRaw = Array.isArray(body.paragraphs) ? body.paragraphs : [];
  const paragraphs = paragraphsRaw
    .map((p) => cleanStr(p, 2000))
    .filter((p) => p.length > 0)
    .slice(0, 12);
  if (paragraphs.length === 0) {
    return NextResponse.json({ error: "حداقل یک بند لازم است." }, { status: 400 });
  }
  const title = cleanStr(body.title, 120);
  if (!title) {
    return NextResponse.json({ error: "عنوان نمی‌تواند خالی باشد." }, { status: 400 });
  }
  try {
    const updated = await db.activityContent.update({
      where: { slug },
      data: {
        title,
        tagline: cleanStr(body.tagline, 160),
        lead: cleanStr(body.lead, 600),
        paragraphs: JSON.stringify(paragraphs),
        placeholder: cleanStr(body.placeholder, 400),
        published: body.published !== false,
      },
    });
    return NextResponse.json({ ok: true, slug: updated.slug });
  } catch {
    return NextResponse.json({ error: "ذخیره‌سازی ناموفق بود." }, { status: 500 });
  }
}

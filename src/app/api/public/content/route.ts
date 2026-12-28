import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { orderActivities, parseParagraphs } from "@/lib/admin-data";

export const dynamic = "force-dynamic";

/** محتوای منتشرشدهٔ سایت — منبع پویای صفحات عمومی با جایگزین محتوای ثابت */
export async function GET() {
  try {
    const [acts, its, evs, chs] = await Promise.all([
      db.activityContent.findMany({ where: { published: true } }),
      db.interview.findMany({
        where: { published: true },
        orderBy: [{ order: "asc" }, { createdAt: "asc" }],
      }),
      db.eventPost.findMany({
        where: { published: true },
        orderBy: [{ order: "asc" }, { createdAt: "desc" }],
      }),
      db.contactChannel.findMany(),
    ]);
    return NextResponse.json({
      activities: orderActivities(acts).map((a) => ({
        slug: a.slug,
        title: a.title,
        tagline: a.tagline,
        lead: a.lead,
        paragraphs: parseParagraphs(a.paragraphs),
        placeholder: a.placeholder,
      })),
      interviews: its.map((i) => ({
        id: i.id,
        title: i.title,
        artist: i.artist,
        summary: i.summary,
      })),
      events: evs.map((e) => ({
        id: e.id,
        type: e.type,
        title: e.title,
        excerpt: e.excerpt,
      })),
      channels: chs.map((c) => ({ key: c.key, label: c.label, value: c.value })),
    });
  } catch {
    return NextResponse.json({ error: "خطا در خواندن محتوا." }, { status: 500 });
  }
}

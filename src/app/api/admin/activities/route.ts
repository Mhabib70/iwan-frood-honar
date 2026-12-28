import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-guard";
import { orderActivities, parseParagraphs } from "@/lib/admin-data";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  const rows = await db.activityContent.findMany();
  return NextResponse.json({
    activities: orderActivities(rows).map((r) => ({
      slug: r.slug,
      title: r.title,
      tagline: r.tagline,
      lead: r.lead,
      paragraphs: parseParagraphs(r.paragraphs),
      placeholder: r.placeholder,
      published: r.published,
    })),
  });
}

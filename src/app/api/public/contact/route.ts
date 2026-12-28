import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { cleanStr } from "@/lib/admin-data";

/** دریافت پیام از فرم تماس صفحهٔ عمومی */
export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "بدنهٔ درخواست نامعتبر است." }, { status: 400 });
  }
  const name = cleanStr(body.name, 80);
  const contact = cleanStr(body.contact, 120);
  const message = cleanStr(body.message, 2000);
  if (!name || !contact || !message) {
    return NextResponse.json(
      { error: "نام، راه ارتباطی و متن پیام همه لازم‌اند." },
      { status: 400 }
    );
  }
  await db.contactMessage.create({ data: { name, contact, message } });
  return NextResponse.json({ ok: true });
}

/* داده‌ها و مبدل‌های مشترک پنل مدیریتی و API عمومی */

export const ACTIVITY_SLUGS = [
  "gallery",
  "atelier",
  "sessions",
  "workshops",
  "exhibitions",
  "articles",
] as const;

export type ActivitySlug = (typeof ACTIVITY_SLUGS)[number];

export const EVENT_TYPES = ["رویداد", "گفت‌وگو", "یادداشت", "اطلاعیه"] as const;
export type EventTypeValue = (typeof EVENT_TYPES)[number];

export const CHANNEL_KEYS = ["phone", "email", "address", "hours", "socials"] as const;

export interface PublicActivity {
  slug: string;
  title: string;
  tagline: string;
  lead: string;
  paragraphs: string[];
  placeholder: string;
}

export function parseParagraphs(json: string): string[] {
  try {
    const v = JSON.parse(json);
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function orderActivities<T extends { slug: string }>(rows: T[]): T[] {
  return [...rows].sort(
    (a, b) =>
      ACTIVITY_SLUGS.indexOf(a.slug as ActivitySlug) -
      ACTIVITY_SLUGS.indexOf(b.slug as ActivitySlug)
  );
}

export const CHANNEL_LABELS: Record<string, string> = {
  phone: "تلفن",
  email: "رایانامه",
  address: "نشانی",
  hours: "ساعات کاری",
  socials: "شبکه‌های اجتماعی",
};

/** پاک‌سازی رشته: حذف فاصله‌های اضافه و محدودیت طول */
export function cleanStr(v: unknown, max = 200): string {
  if (typeof v !== "string") return "";
  return v.trim().slice(0, max);
}

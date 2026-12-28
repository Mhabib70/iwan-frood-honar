"use client";

import { useEffect, useState } from "react";
import type { Activity, EventItem, RouteKey } from "@/lib/content";

/* دادهٔ پویای سایت از پنل مدیریت — با نگه‌داشتن محتوای ثابت به‌عنوان جایگزین */

export interface SiteActivity {
  slug: string;
  title: string;
  tagline: string;
  lead: string;
  paragraphs: string[];
  placeholder: string;
}

export interface SiteInterview {
  id: string;
  title: string;
  artist: string;
  summary: string;
}

export interface SiteEvent {
  id: string;
  type: EventItem["type"];
  title: string;
  excerpt: string;
}

export interface SiteChannel {
  key: string;
  label: string;
  value: string;
}

export interface SiteData {
  activities: SiteActivity[];
  interviews: SiteInterview[];
  events: SiteEvent[];
  channels: SiteChannel[];
}

/** دریافت یک‌بارهٔ محتوای پویا؛ null یعنی هنوز بارگذاری نشده یا در دسترس نیست */
export function useSiteData(): SiteData | null {
  const [data, setData] = useState<SiteData | null>(null);

  useEffect(() => {
    let alive = true;
    fetch("/api/public/content")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: SiteData | null) => {
        if (alive && d) setData(d);
      })
      .catch(() => {
        /* محتوای ثابت باقی می‌ماند */
      });
    return () => {
      alive = false;
    };
  }, []);

  return data;
}

/** فعالیت‌های پویا یا محتوای ثابت — با فیلد مسیر سازگار با نماهای سایت */
export function toActivityList(
  data: SiteData | null,
  fallback: Activity[]
): Activity[] {
  return data?.activities.length
    ? data.activities.map(
        (a): Activity => ({ ...a, route: `activities/${a.slug}` as RouteKey })
      )
    : fallback;
}

/** رویدادهای پویا یا محتوای ثابت */
export function toEventList(data: SiteData | null, fallback: EventItem[]): EventItem[] {
  return data?.events.length
    ? data.events.map(({ type, title, excerpt }) => ({ type, title, excerpt }))
    : fallback;
}

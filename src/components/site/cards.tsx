"use client";

import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Activity, EventItem } from "@/lib/content";
import { ArchCard, ArchPanel } from "./arch";
import { SoonChip, SoftChip } from "./chips";

/* ---------------- Activity card (کارت ایوانی فعالیت) ---------------- */

export function ActivityCard({
  activity,
  index,
  onOpen,
  className,
}: {
  activity: Activity;
  index: number;
  onOpen: (route: Activity["route"]) => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onOpen(activity.route)}
      className={cn(
        "group block w-full text-start transition-transform duration-300 hover:-translate-y-1 focus-visible:outline-none focus-visible:-translate-y-1",
        className
      )}
      aria-label={activity.title}
    >
      <ArchCard
        className="text-brand/30 transition-colors duration-300 group-hover:text-brand/70 group-focus-visible:text-brand/70"
        glyph={
          <span
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-current bg-white text-sm font-bold text-brand/80"
          >
            {["۱", "۲", "۳", "۴", "۵", "۶"][index] ?? index + 1}
          </span>
        }
      >
        <h3 className="text-lg font-bold text-ink">{activity.title}</h3>
        <p className="mt-1 text-[11px] font-semibold text-gold-deep">
          {activity.tagline}
        </p>
        <p className="mt-3 line-clamp-3 text-[13px] leading-7 text-ink-soft">
          {activity.lead}
        </p>
        <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-[13px] font-semibold text-brand transition-all group-hover:gap-2.5">
          مشاهده بخش
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </span>
      </ArchCard>
    </button>
  );
}

/* ---------------- Event card (کارت ایوانی رویداد) ---------------- */

export function EventCard({
  item,
  className,
}: {
  item: EventItem;
  className?: string;
}) {
  return (
    <article className={cn("group h-full", className)}>
      <ArchCard
        className="text-brand/30 transition-colors duration-300 group-hover:text-brand/70"
        glyph={
          <ArchPanelGlyph type={item.type} />
        }
      >
        <div className="flex flex-wrap items-center gap-2">
          <SoftChip tone="brand">{item.type}</SoftChip>
          <SoonChip label="تاریخ به‌زودی" />
        </div>
        <h3 className="mt-3 font-bold leading-7 text-ink">{item.title}</h3>
        <p className="mt-2 line-clamp-3 text-[13px] leading-7 text-ink-soft">
          {item.excerpt}
        </p>
        <p className="mt-auto pt-4 text-xs font-medium text-ink-soft/80">
          جزئیات به‌زودی اعلام می‌شود.
        </p>
      </ArchCard>
    </article>
  );
}

function ArchPanelGlyph({ type }: { type: string }) {
  const initial = type === "اطلاعیه" ? "ا" : type === "گفت‌وگو" ? "گ" : type === "یادداشت" ? "ی" : "ر";
  return (
    <span
      aria-hidden="true"
      className="flex h-9 w-9 items-center justify-center rounded-full border border-current bg-white text-sm font-bold text-brand/80"
    >
      {initial}
    </span>
  );
}

/* ---------------- Interview placeholder (گفت‌وگوی به‌زودی) ---------------- */

export function InterviewCard({
  label,
  subtitle,
  published = false,
  className,
}: {
  label: string;
  /** زیرنویس کارت — پیش‌فرض: گفت‌وگو با هنرمندان گیلان */
  subtitle?: string;
  /** گفت‌وگوی منتشرشدهٔ پنل: بدون قاب نقطه‌چین و بدون نشان «به‌زودی» */
  published?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("group h-full", className)}>
      <ArchCard
        dashed={!published}
        className="text-brand/25 transition-colors duration-300 group-hover:text-brand/50"
        innerClassName="items-center justify-center text-center gap-3"
        glyph={
          <span
            aria-hidden="true"
            className={
              "flex h-9 w-9 items-center justify-center rounded-full border bg-white " +
              (published
                ? "border-brand/30 text-[#32707E]"
                : "border-dashed border-current text-gold-deep")
            }
          >
            <MicGlyph />
          </span>
        }
      >
        <h3 className="font-bold text-ink">{label}</h3>
        <p className="text-[13px] leading-7 text-ink-soft">
          {subtitle ?? "گفت‌وگو با هنرمندان گیلان"}
        </p>
        {published ? (
          <span className="text-xs font-semibold text-[#32707E]">مطالعهٔ گفت‌وگو</span>
        ) : (
          <SoonChip label="به‌زودی منتشر می‌شود" className="mt-2" />
        )}
      </ArchCard>
    </div>
  );
}

function MicGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden="true">
      <rect
        x="9"
        y="3"
        width="6"
        height="11"
        rx="3"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M5.5 11.5C5.5 14.8 8.4 17.5 12 17.5C15.6 17.5 18.5 14.8 18.5 11.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path d="M12 17.5V21" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/* ---------------- Info panel (اعلان جای‌نگهدار) ---------------- */

export function InfoPanel({
  title,
  children,
  className,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <ArchPanel
      dashed
      className={cn("text-brand/35", className)}
      bodyClassName="border-brand/25 bg-mist/40 px-6 py-7 sm:px-8"
    >
      <h3 className="font-bold text-ink">{title}</h3>
      <p className="mt-2 max-w-2xl text-[13px] leading-8 text-ink-soft">
        {children}
      </p>
    </ArchPanel>
  );
}

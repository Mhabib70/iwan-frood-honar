"use client";

import Image from "next/image";
import { Clock3 } from "lucide-react";
import type { Course, GalleryItem, NewsItem } from "@/lib/content";
import { cn } from "@/lib/utils";
import { SoonChip, SoftChip } from "./chips";
import { useInquiry } from "./inquiry";

/* ---------------- Course card ---------------- */

export function CourseCard({
  course,
  className,
}: {
  course: Course;
  className?: string;
}) {
  const inquiry = useInquiry();
  return (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-card transition-all duration-300 hover:-translate-y-1 hover:border-brand/25 hover:shadow-card-hover",
        className
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <Image
          src={course.image}
          alt={course.title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.045]"
        />
        <span className="absolute start-3 top-3 rounded-full border border-white/40 bg-white/90 px-3 py-1 text-xs font-semibold text-brand-deep backdrop-blur">
          {course.category}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <h3 className="text-lg font-bold text-ink">{course.title}</h3>
        <p className="text-[13px] leading-7 text-ink-soft">{course.description}</p>
        <div className="mt-auto space-y-3 pt-1">
          <p className="flex items-center gap-1.5 text-xs text-ink-soft">
            <Clock3 className="h-3.5 w-3.5 text-gold-deep" aria-hidden="true" />
            برنامه کلاس‌ها و ثبت‌نام: به‌زودی
          </p>
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-line/80 pt-3">
            <SoftChip tone="gold" className="whitespace-nowrap">
              {course.level}
            </SoftChip>
            <button
              type="button"
              onClick={() => inquiry.open(course.title)}
              className="inline-flex items-center gap-1.5 whitespace-nowrap text-[13px] font-semibold text-brand transition-all hover:gap-2.5"
            >
              درخواست اطلاعات
              <span aria-hidden="true">←</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

/* ---------------- News card ---------------- */

export function NewsCard({
  item,
  horizontal = false,
  className,
}: {
  item: NewsItem;
  horizontal?: boolean;
  className?: string;
}) {
  return (
    <article
      className={cn(
        "group overflow-hidden rounded-2xl border border-line bg-card transition-all duration-300 hover:-translate-y-1 hover:border-brand/25 hover:shadow-card-hover",
        horizontal && "grid sm:grid-cols-[190px_1fr]",
        className
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden",
          horizontal ? "h-40 sm:h-full" : "aspect-[16/10]"
        )}
      >
        <Image
          src={item.image}
          alt={item.title}
          fill
          sizes="(max-width: 640px) 100vw, 320px"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
      </div>
      <div className={cn("flex flex-col gap-2.5 p-5", horizontal && "sm:p-6")}>
        <div className="flex flex-wrap items-center gap-2">
          <SoftChip tone={item.type === "اخبار" ? "brand" : "gold"}>
            {item.type}
          </SoftChip>
          <SoonChip label="تاریخ انتشار به‌زودی" />
        </div>
        <h3 className="font-bold leading-8 text-ink">{item.title}</h3>
        <p className="text-[13px] leading-7 text-ink-soft">{item.excerpt}</p>
        <p className="mt-auto pt-2 text-xs font-medium text-ink-soft/80">
          متن کامل به‌زودی در همین بخش منتشر می‌شود.
        </p>
      </div>
    </article>
  );
}

/* ---------------- Gallery tile ---------------- */

export function GalleryTile({ item }: { item: GalleryItem }) {
  return (
    <figure className="group relative aspect-square overflow-hidden rounded-2xl border border-line">
      <Image
        src={item.image}
        alt={item.label}
        fill
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        className="object-cover transition-transform duration-500 group-hover:scale-[1.05]"
      />
      <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/75 via-ink/35 to-transparent p-4 pt-10 text-white">
        <p className="text-sm font-semibold">{item.label}</p>
        <p className="mt-0.5 text-xs text-white/80">{item.category}</p>
      </figcaption>
    </figure>
  );
}

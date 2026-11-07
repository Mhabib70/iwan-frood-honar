"use client";

import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import {
  COURSES,
  COURSE_CATEGORIES,
  type CourseCategory,
} from "@/lib/content";
import { PageHeader } from "@/components/site/page-header";
import { Container } from "@/components/site/container";
import { Reveal } from "@/components/site/reveal";
import { CourseCard } from "@/components/site/cards";
import { useInquiry } from "@/components/site/inquiry";
import { cn } from "@/lib/utils";

export function CoursesView() {
  const [filter, setFilter] = useState<"همه" | CourseCategory>("همه");
  const inquiry = useInquiry();

  const visible =
    filter === "همه" ? COURSES : COURSES.filter((c) => c.category === filter);

  return (
    <>
      <PageHeader
        eyebrow="دوره‌های آموزشی"
        title="مسیر آموختن، گام‌به‌گام"
        lead="دوره‌های مؤسسه در حوزه‌های هنرهای سنتی، موسیقی و هنرهای تجسمی برگزار می‌شود؛ برنامه زمان‌بندی و ثبت‌نام هر دوره به‌زودی اعلام خواهد شد."
      />

      <section className="py-14 lg:py-20">
        <Container>
          {/* Filters */}
          <Reveal className="flex flex-wrap items-center gap-2.5">
            {COURSE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                aria-pressed={filter === cat}
                className={cn(
                  "h-10 rounded-full border px-5 text-sm font-medium transition-colors",
                  filter === cat
                    ? "border-brand bg-brand text-white shadow-[0_10px_22px_-14px_rgba(50,112,126,0.7)]"
                    : "border-line bg-white text-ink-soft hover:border-brand/40 hover:text-brand"
                )}
              >
                {cat}
              </button>
            ))}
          </Reveal>

          {/* Grid */}
          <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((c, i) => (
              <Reveal key={c.slug} delay={i * 0.06} className="h-full">
                <CourseCard course={c} />
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* CTA band */}
      <section className="border-t border-line bg-mist/60 py-14">
        <Container>
          <Reveal>
            <div className="flex flex-col items-center justify-between gap-6 rounded-3xl border border-line bg-white p-8 text-center sm:p-10 md:flex-row md:text-start">
              <div>
                <h2 className="text-xl font-bold text-ink md:text-2xl">
                  دوره موردنظرتان را پیدا نکردید؟
                </h2>
                <p className="mt-3 max-w-xl text-[14px] leading-8 text-ink-soft">
                  اگر به حوزه دیگری از هنر علاقه‌مندید یا سطح خاصی مدنظرتان
                  است، برای ما بنویسید؛ برنامه دوره‌های جدید با درنظرگرفتن
                  علاقه هنرجویان چیده می‌شود.
                </p>
              </div>
              <button
                type="button"
                onClick={() => inquiry.open()}
                className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-brand px-8 text-sm font-semibold text-white transition-colors hover:bg-brand-deep"
              >
                درخواست مشاوره
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  );
}

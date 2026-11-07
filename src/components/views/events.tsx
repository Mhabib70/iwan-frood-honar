"use client";

import { CalendarDays, MapPin, Info } from "lucide-react";
import { EVENTS } from "@/lib/content";
import { PageHeader } from "@/components/site/page-header";
import { Container } from "@/components/site/container";
import { Reveal } from "@/components/site/reveal";
import { SoonChip, SoftChip } from "@/components/site/chips";

export function EventsView() {
  return (
    <>
      <PageHeader
        eyebrow="رویدادها"
        title="رویدادهای فرهنگی و هنری"
        lead="نمایشگاه‌ها، کارگاه‌ها و برنامه‌های موسیقی مؤسسه؛ تاریخ و مکان دقیق هر رویداد، هم‌زمان با اعلام برنامه فصلی منتشر می‌شود."
      />

      <section className="py-14 lg:py-20">
        <Container>
          <div className="grid gap-6 lg:grid-cols-3">
            {EVENTS.map((e, i) => (
              <Reveal key={e.title} delay={i * 0.08} className="h-full">
                <article className="flex h-full flex-col rounded-2xl border border-line bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand/25 hover:shadow-card-hover">
                  <div className="flex items-center justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-mist text-brand">
                      <CalendarDays className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <SoftChip tone="brand">{e.type}</SoftChip>
                  </div>
                  <h2 className="mt-5 text-lg font-bold leading-8 text-ink">
                    {e.title}
                  </h2>
                  <p className="mt-2 text-[13px] leading-8 text-ink-soft">
                    {e.description}
                  </p>
                  <div className="mt-auto flex flex-wrap gap-2 pt-5">
                    <SoonChip label="تاریخ به‌زودی" />
                    <SoonChip label="مکان به‌زودی" />
                  </div>
                </article>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-10">
            <div className="flex items-start gap-4 rounded-2xl border-2 border-dashed border-line bg-mist/40 p-6">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-gold-deep">
                <Info className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-bold text-ink">برنامه کامل رویدادها</h3>
                <p className="mt-2 max-w-2xl text-[13px] leading-8 text-ink-soft">
                  <MapPin className="me-1 inline h-4 w-4 text-brand" aria-hidden="true" />
                  جزئیات کامل رویدادها — شامل زمان، مکان و شیوه شرکت — با نهایی‌شدن
                  برنامه فصلی، در همین بخش و از راه فرم مشاوره اعلام می‌شود.
                </p>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  );
}

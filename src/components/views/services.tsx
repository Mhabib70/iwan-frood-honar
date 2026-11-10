"use client";

import Image from "next/image";
import {
  CalendarDays,
  Frame,
  GraduationCap,
  Handshake,
  MessagesSquare,
  Sprout,
  ArrowLeft,
} from "lucide-react";
import { SERVICES } from "@/lib/content";
import { PageHeader } from "@/components/site/page-header";
import { Container } from "@/components/site/container";
import { Reveal } from "@/components/site/reveal";
import { SectionHeading } from "@/components/site/section-heading";
import { useInquiry } from "@/components/site/inquiry";

const SERVICE_ICONS = [
  GraduationCap,
  CalendarDays,
  Frame,
  Sprout,
  MessagesSquare,
  Handshake,
];

export function ServicesView() {
  const inquiry = useInquiry();

  return (
    <>
      <PageHeader
        eyebrow="خدمات"
        title="خدمات فرهنگی و هنری مؤسسه"
        lead="فعالیت‌های مؤسسه در قالب شش خدمت اصلی سامان یافته است؛ از آموزش و کارگاه تا نمایشگاه، حمایت از آفرینش و مشاوره."
      />

      <section className="py-14 lg:py-20">
        <Container>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((s, i) => {
              const Icon = SERVICE_ICONS[i % SERVICE_ICONS.length];
              return (
                <Reveal key={s.title} delay={(i % 3) * 0.07} className="h-full">
                  <div className="flex h-full flex-col gap-4 rounded-2xl border border-line bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand/25 hover:shadow-card-hover">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-soft text-brand">
                      <Icon className="h-5.5 w-5.5" aria-hidden="true" />
                    </span>
                    <h3 className="text-lg font-bold text-ink">{s.title}</h3>
                    <p className="text-[13px] leading-8 text-ink-soft">
                      {s.longDescription}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </Container>
      </section>

      {/* Collaboration band */}
      <section className="border-t border-line bg-mist/60 py-16 lg:py-20">
        <Container>
          <div className="grid items-center gap-10 lg:grid-cols-[1fr_0.85fr] lg:gap-14">
            <Reveal>
              <SectionHeading
                eyebrow="همکاری"
                title="برای همکاری و بهره‌مندی از خدمات"
                description="اگر مدرسه، سازمان یا گروه هنری هستید و برای برنامه‌های فرهنگی و هنری خود شریک و مشاور می‌خواهید، یا قصد همکاری با مؤسسه را دارید، از راه فرم مشاوره پیام بگذارید."
              />
              <button
                type="button"
                onClick={() => inquiry.open()}
                className="mt-7 inline-flex h-12 items-center gap-2 rounded-full bg-brand px-8 text-sm font-semibold text-white transition-colors hover:bg-brand-deep"
              >
                ارسال درخواست همکاری
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-line">
                <Image
                  src="/images/gallery-exhibition.jpg"
                  alt="سالن نمایشگاه آثار هنری"
                  fill
                  sizes="(max-width: 1024px) 90vw, 480px"
                  className="object-cover"
                />
              </div>
            </Reveal>
          </div>
        </Container>
      </section>
    </>
  );
}

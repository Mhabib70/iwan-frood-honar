"use client";

import Image from "next/image";
import {
  ArrowLeft,
  CalendarDays,
  GraduationCap,
  HeartHandshake,
  Landmark,
  Palette,
  Play,
} from "lucide-react";
import {
  COURSES,
  EVENTS,
  GALLERY,
  INSTITUTE,
  NEWS,
  PILLARS,
  type RouteKey,
} from "@/lib/content";
import { Container } from "@/components/site/container";
import { Reveal } from "@/components/site/reveal";
import { SectionHeading } from "@/components/site/section-heading";
import { ArchGlyph, ArchOutline } from "@/components/site/arch";
import { SoonChip, SoftChip } from "@/components/site/chips";
import { CourseCard, GalleryTile, NewsCard } from "@/components/site/cards";
import { InquiryForm } from "@/components/site/inquiry-form";

/* ================= Hero ================= */

function Hero({ navigate }: { navigate: (r: RouteKey) => void }) {
  return (
    <section className="relative overflow-hidden bg-white">
      <ArchOutline
        className="pointer-events-none absolute -top-32 start-1/2 h-[560px] w-[380px] -translate-x-1/2 text-brand/[0.06]"
        strokeWidth={1.2}
      />
      <Container className="relative grid items-center gap-12 py-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-20">
        <Reveal>
          <p className="inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand-soft px-4 py-1.5 text-xs font-semibold text-brand-deep">
            <ArchGlyph className="h-3.5 w-3 text-gold" aria-hidden="true" />
            {INSTITUTE.fullName}
          </p>
          <h1 className="mt-6 text-4xl font-extrabold leading-[1.45] text-ink md:text-5xl md:leading-[1.4] xl:text-[3.4rem] xl:leading-[1.35]">
            ایوانی برای{" "}
            <span className="relative inline-block text-gold-deep">
              رویش هنر
              <svg
                viewBox="0 0 120 12"
                aria-hidden="true"
                className="absolute -bottom-1.5 start-0 w-full text-gold/60"
              >
                <path
                  d="M3 9 C 30 3, 60 3, 117 8"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>
          <p className="mt-6 max-w-xl text-[15px] leading-9 text-ink-soft md:text-base">
            {INSTITUTE.heroText}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => navigate("courses")}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-brand px-8 text-sm font-semibold text-white shadow-[0_14px_30px_-14px_rgba(50,112,126,0.6)] transition-colors hover:bg-brand-deep"
            >
              مشاهده دوره‌ها
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => navigate("about")}
              className="inline-flex h-12 items-center rounded-full border border-ink/15 bg-white px-8 text-sm font-semibold text-ink transition-colors hover:border-brand/40 hover:text-brand"
            >
              آشنایی با مؤسسه
            </button>
          </div>
          <p className="mt-9 flex items-center gap-3 text-sm font-medium text-ink-soft">
            <span>هنر</span>
            <span className="h-1 w-1 rounded-full bg-gold" aria-hidden="true" />
            <span>آموزش</span>
            <span className="h-1 w-1 rounded-full bg-gold" aria-hidden="true" />
            <span>فرهنگ</span>
          </p>
        </Reveal>

        <Reveal delay={0.12} className="relative">
          <div className="relative mx-auto aspect-[3/4] max-w-[430px]">
            <div className="absolute inset-0 arch-mask overflow-hidden bg-mist">
              <Image
                src="/images/hero-arch.jpg"
                alt="ایوان معماری ایرانی در نور ملایم"
                fill
                priority
                sizes="(max-width: 1024px) 90vw, 430px"
                className="object-cover"
              />
            </div>
            <ArchOutline
              className="absolute -bottom-5 -start-5 h-[calc(100%+40px)] w-[calc(100%+40px)] text-gold/70"
              strokeWidth={1.4}
            />
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

/* ================= Introduction ================= */

const FEATURES = [
  {
    icon: Palette,
    title: "هنر",
    text: "پرورش ذوق و توانایی آفرینش اثری اصیل و ماندگار.",
  },
  {
    icon: GraduationCap,
    title: "آموزش",
    text: "آموزشی منظم، گام‌به‌گام و الهام‌بخش برای همه سطوح.",
  },
  {
    icon: Landmark,
    title: "فرهنگ",
    text: "گسترش فرهنگ از راه هنر و پیوند آن با زندگی روزمره.",
  },
];

function Introduction() {
  return (
    <section className="border-y border-line bg-mist/60 py-16 lg:py-24">
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <SectionHeading
              eyebrow="درباره مؤسسه"
              title="مکانی برای آموختن، آفریدن و بهاشتن هنر"
              className="md:block"
            />
            <div className="mt-5 space-y-5 text-[15px] leading-9 text-ink-soft">
              <p>
                {INSTITUTE.fullName} با تکیه بر میراث هنری ایران و نگاهی معاصر،
                فضایی آرام و آموزنده برای پرورش استعدادهای هنری فراهم کرده است؛
                جایی که سنت و نوآوری در کنار هم معنا می‌یابند.
              </p>
              <p>
                ما باور داریم هنر افزون بر مهارتی برای آفریدن، زبانی برای فهمیدن
                جهان و نزدیک‌شدن انسان‌ها به یکدیگر است؛ و مسیر ما، همراه‌کردن
                هنرجویان در این راه است — از نخستین قدم‌ها تا آفرینش آثاری که
                ماندگارند.
              </p>
            </div>
          </Reveal>
          <Reveal delay={0.1} className="relative">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-line bg-white">
              <Image
                src="/images/about.jpg"
                alt="آتلیه هنری با نور طبیعی"
                fill
                sizes="(max-width: 1024px) 90vw, 520px"
                className="object-cover"
              />
            </div>
            <ArchGlyph className="absolute -bottom-4 end-6 h-10 w-8 text-gold/70" />
          </Reveal>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-3">
          {FEATURES.map((f, i) => (
            <Reveal key={f.title} delay={i * 0.08}>
              <div className="flex h-full flex-col gap-3 rounded-2xl border border-line bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand/25 hover:shadow-card-hover">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-soft text-brand">
                  <f.icon className="h-5.5 w-5.5" aria-hidden="true" />
                </span>
                <h3 className="text-base font-bold text-ink">{f.title}</h3>
                <p className="text-[13px] leading-7 text-ink-soft">{f.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

/* ================= Featured courses ================= */

function FeaturedCourses({ navigate }: { navigate: (r: RouteKey) => void }) {
  return (
    <section className="py-16 lg:py-24">
      <Container>
        <SectionHeading
          eyebrow="دوره‌های آموزشی"
          title="دوره‌های منتخب مؤسسه"
          description="برنامه‌ای گام‌به‌گام برای آغاز یا تداوم مسیر هنری شما؛ در حوزه‌های اصیل هنر ایران و هنرهای تجسمی."
          action={
            <button
              type="button"
              onClick={() => navigate("courses")}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand transition-all hover:gap-3"
            >
              مشاهده همه دوره‌ها
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
          }
        />
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {COURSES.slice(0, 4).map((c, i) => (
            <Reveal key={c.slug} delay={i * 0.07} className="h-full">
              <CourseCard course={c} />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

/* ================= Services ================= */

function ServicesBand({ navigate }: { navigate: (r: RouteKey) => void }) {
  const items = [
    {
      title: "آموزش هنری",
      text: "دوره‌های منظم و کارگاه‌های تخصصی برای گروه‌های سنی مختلف.",
    },
    {
      title: "برگزاری رویدادهای فرهنگی",
      text: "طراحی و اجرای نشست‌ها، کارگاه‌ها و برنامه‌های فرهنگی.",
    },
    {
      title: "نمایشگاه آثار",
      text: "معرفی آثار هنرجویان و هنرمندان در فضایی آرام و حرفه‌ای.",
    },
  ];
  return (
    <section className="border-y border-line bg-mist/60 py-16 lg:py-24">
      <Container>
        <SectionHeading
          eyebrow="خدمات"
          title="خدمات فرهنگی و هنری"
          description="از آموزش و کارگاه تا نمایشگاه و مشاوره؛ در کنار شما و برای گسترش فرهنگ و هنر."
          action={
            <button
              type="button"
              onClick={() => navigate("services")}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand transition-all hover:gap-3"
            >
              آشنایی با خدمات
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
          }
        />
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {items.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.08}>
              <div className="group flex h-full items-start gap-4 rounded-2xl border border-line bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand/25 hover:shadow-card-hover">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft font-bold text-brand">
                  {["۱", "۲", "۳"][i]}
                </span>
                <div>
                  <h3 className="font-bold text-ink">{s.title}</h3>
                  <p className="mt-2 text-[13px] leading-7 text-ink-soft">
                    {s.text}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

/* ================= Pillars: هنر، آموزش، فرهنگ ================= */

function Pillars() {
  return (
    <section className="relative overflow-hidden py-20 lg:py-28">
      <ArchOutline
        className="pointer-events-none absolute start-1/2 top-1/2 h-[720px] w-[480px] -translate-x-1/2 -translate-y-1/2 text-brand/[0.05]"
        strokeWidth={1.2}
      />
      <Container className="relative">
        <SectionHeading
          eyebrow="چشم‌انداز ما"
          title="سه ستون راه مؤسسه"
          align="center"
        />
        <div className="mt-14 flex flex-col items-center gap-10 md:flex-row md:items-stretch md:justify-center md:gap-14">
          {PILLARS.map((p, i) => (
            <div key={p.word} className="contents">
              <Reveal delay={i * 0.12} className="flex justify-center">
                <div className="group flex w-64 flex-col items-center text-center">
                  <span
                    className={
                      "text-4xl font-black tracking-tight transition-colors duration-300 md:text-5xl " +
                      (i === 1 ? "text-gold-deep" : "text-brand")
                    }
                  >
                    {p.word}
                  </span>
                  <span
                    aria-hidden="true"
                    className="mt-4 block h-px w-10 bg-line transition-all duration-300 group-hover:w-16 group-hover:bg-gold"
                  />
                  <p className="mt-4 text-[13px] leading-7 text-ink-soft">
                    {p.line}
                  </p>
                </div>
              </Reveal>
              {i < PILLARS.length - 1 ? (
                <ArchGlyph
                  aria-hidden="true"
                  className="hidden self-center text-gold/50 md:block"
                />
              ) : null}
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

/* ================= News & events ================= */

function NewsEvents({ navigate }: { navigate: (r: RouteKey) => void }) {
  return (
    <section className="border-y border-line bg-mist/60 py-16 lg:py-24">
      <Container>
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-10">
          {/* News */}
          <div>
            <SectionHeading
              eyebrow="اخبار و مقالات"
              title="آخرین اخبار و یادداشت‌ها"
              action={
                <button
                  type="button"
                  onClick={() => navigate("news")}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand transition-all hover:gap-3"
                >
                  همه اخبار و مقالات
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </button>
              }
            />
            <div className="mt-8 space-y-5">
              {NEWS.slice(0, 2).map((n, i) => (
                <Reveal key={n.title} delay={i * 0.08}>
                  <NewsCard item={n} horizontal />
                </Reveal>
              ))}
            </div>
          </div>

          {/* Events */}
          <div>
            <SectionHeading
              eyebrow="رویدادها"
              title="رویدادهای پیش رو"
              action={
                <button
                  type="button"
                  onClick={() => navigate("events")}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand transition-all hover:gap-3"
                >
                  همه رویدادها
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </button>
              }
            />
            <div className="mt-8 space-y-5">
              {EVENTS.slice(0, 2).map((e, i) => (
                <Reveal key={e.title} delay={i * 0.08}>
                  <div className="flex items-start gap-4 rounded-2xl border border-line bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-brand/25 hover:shadow-card-hover">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-mist text-brand">
                      <CalendarDays className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-ink">{e.title}</h3>
                        <SoftChip tone="brand">{e.type}</SoftChip>
                      </div>
                      <p className="mt-1.5 text-[13px] leading-7 text-ink-soft">
                        {e.description}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <SoonChip label="تاریخ به‌زودی" />
                        <SoonChip label="مکان به‌زودی" />
                      </div>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

/* ================= Gallery strip ================= */

function GalleryStrip({ navigate }: { navigate: (r: RouteKey) => void }) {
  return (
    <section className="py-16 lg:py-24">
      <Container>
        <SectionHeading
          eyebrow="گالری"
          title="نگاهی به فضا و آثار"
          description="گوشه‌هایی از معماری، آثار و کارگاه‌ها؛ گنجینه تصاویر مؤسسه به‌تدریج کامل می‌شود."
          action={
            <button
              type="button"
              onClick={() => navigate("gallery")}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand transition-all hover:gap-3"
            >
              مشاهده گالری
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
          }
        />
        <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3">
          {GALLERY.slice(0, 6).map((g, i) => (
            <Reveal key={g.image + g.label} delay={i * 0.05}>
              <GalleryTile item={g} />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

/* ================= Inquiry CTA ================= */

function InquiryBand() {
  return (
    <section
      id="inquiry"
      className="border-t border-line bg-mist/60 py-16 lg:py-24"
    >
      <Container>
        <Reveal>
          <div className="grid gap-10 rounded-3xl border border-line bg-white p-7 shadow-[0_24px_60px_-40px_rgba(35,31,32,0.25)] sm:p-10 lg:grid-cols-[1fr_0.9fr] lg:gap-14 lg:p-12">
            <div>
              <SectionHeading
                eyebrow="مشاوره و ثبت‌نام"
                title="برای انتخاب مسیر هنری‌تان همراهتان هستیم"
                description="اگر برای انتخاب دوره، همکاری یا شرکت در برنامه‌های مؤسسه پرسشی دارید، درخواستتان را ثبت کنید تا پاسخ داده شود."
              />
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <span className="flex items-center gap-2 text-[13px] text-ink-soft">
                  <HeartHandshake
                    className="h-4 w-4 text-brand"
                    aria-hidden="true"
                  />
                  پاسخ‌گویی کارشناسان مؤسسه
                </span>
                <SoonChip label="راه‌های ارتباطی به‌زودی اعلام می‌شود" />
              </div>
            </div>
            <div className="rounded-2xl bg-mist/50 p-5 sm:p-6">
              <InquiryForm />
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

/* ================= Home ================= */

export function HomeView({ navigate }: { navigate: (r: RouteKey) => void }) {
  return (
    <>
      <Hero navigate={navigate} />
      <Introduction />
      <FeaturedCourses navigate={navigate} />
      <ServicesBand navigate={navigate} />
      <Pillars />
      <NewsEvents navigate={navigate} />
      <GalleryStrip navigate={navigate} />
      <InquiryBand />
    </>
  );
}

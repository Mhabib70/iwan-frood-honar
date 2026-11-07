"use client";

import { ArrowLeft } from "lucide-react";
import {
  ACTIVITIES,
  EVENTS,
  INSTITUTE,
  INTERVIEWS,
  TRIAD,
  type RouteKey,
} from "@/lib/content";
import { Container } from "@/components/site/container";
import { Reveal } from "@/components/site/reveal";
import { SectionHeading } from "@/components/site/section-heading";
import { ArchGlyph } from "@/components/site/arch";
import { ArchFrieze, IwanPattern } from "@/components/site/iwan-pattern";
import { ActivityCard, EventCard, InterviewCard } from "@/components/site/cards";
import { SoonChip } from "@/components/site/chips";

/* ================= Hero ================= */

function Hero({ navigate }: { navigate: (r: RouteKey) => void }) {
  function scrollToActivities() {
    document.getElementById("activities")?.scrollIntoView({ behavior: "smooth" });
  }
  return (
    <section className="relative overflow-hidden bg-white">
      {/* پس‌زمینه‌ی الگوی ایوان‌های تکرارشونده */}
      <IwanPattern
        className="absolute inset-0 h-full w-full text-brand opacity-90"
        fill="#FFFFFF"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-white/72 via-white/85 to-white/68"
      />
      <Container className="relative flex min-h-[560px] flex-col items-center justify-center py-20 text-center lg:min-h-[640px] lg:py-24">
        <Reveal className="flex flex-col items-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-brand/20 bg-white/80 px-4 py-1.5 text-xs font-semibold text-brand-deep backdrop-blur">
            <ArchGlyph className="h-3.5 w-3 text-gold" aria-hidden="true" />
            {INSTITUTE.fullName}
          </p>
          <h1 className="mt-7 max-w-3xl text-4xl font-extrabold leading-[1.5] text-ink md:text-5xl md:leading-[1.45] xl:text-[3.4rem] xl:leading-[1.4]">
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
          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => navigate("events")}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-brand px-8 text-sm font-semibold text-white shadow-[0_14px_30px_-14px_rgba(50,112,126,0.6)] transition-colors hover:bg-brand-deep"
            >
              آخرین رویدادها
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={scrollToActivities}
              className="inline-flex h-12 items-center rounded-full border border-ink/15 bg-white px-8 text-sm font-semibold text-ink transition-colors hover:border-brand/40 hover:text-brand"
            >
              فعالیت‌های ما
            </button>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

/* ================= سه‌گانه: هنر | اندیشه | گفتگو ================= */

function TriadBand() {
  return (
    <section className="relative overflow-hidden border-y border-line bg-mist/70">
      {/* نوارهای ایوانی در لبه‌های بالا و پایین بخش */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-11 overflow-hidden text-brand opacity-45">
        <ArchFrieze className="h-full w-full" />
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-11 rotate-180 overflow-hidden text-brand opacity-45">
        <ArchFrieze className="h-full w-full" />
      </div>

      <Container className="relative py-20 text-center lg:py-24">
        <Reveal>
          <ArchGlyph
            className="mx-auto h-6 w-4.5 text-gold"
            aria-hidden="true"
          />
          <div className="mt-8 flex flex-col items-center justify-center gap-5 sm:flex-row sm:gap-8 lg:gap-10">
            {TRIAD.words.map((word, i) => (
              <div key={word} className="contents">
                {i > 0 ? (
                  <span
                    aria-hidden="true"
                    className="hidden h-10 w-px bg-brand/25 sm:block"
                  />
                ) : null}
                <span
                  className={
                    "text-4xl font-black tracking-tight md:text-5xl " +
                    (i === 1 ? "text-gold-deep" : "text-brand")
                  }
                >
                  {word}
                </span>
              </div>
            ))}
          </div>
          <p className="mx-auto mt-8 max-w-2xl border-t border-line pt-6 text-[15px] leading-9 text-ink-soft md:text-base">
            {TRIAD.line}
          </p>
        </Reveal>
      </Container>
    </section>
  );
}

/* ================= درباره ایوان فرود هنر ================= */

function AboutTeaser({ navigate }: { navigate: (r: RouteKey) => void }) {
  return (
    <section className="py-16 lg:py-24">
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <SectionHeading
              eyebrow="درباره ما"
              title="درباره ایوان فرود هنر"
            />
            <div className="mt-5 space-y-5 text-[15px] leading-9 text-ink-soft">
              <p>
                {INSTITUTE.fullName} بستری آرام و اصیل برای دیدن، اندیشیدن و
                گفت‌وگو درباره هنر است؛ جایی که سنت و نگاه معاصر در کنار هم
                معنا می‌یابند و هنر، از نگارخانه و آتلیه تا نشست و نمایشگاه،
                فرصتی برای ریشه‌دادن می‌یابد.
              </p>
              <p>
                ما باور داریم هنر افزون بر مهارتی برای آفریدن، زبانی برای فهمیدن
                جهان و نزدیک‌شدن انسان‌ها به یکدیگر است؛ و راه ما، همنشینی و
                گفت‌وگو است — از نخستین تماشا تا آفرینش آثاری که ماندگارند.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate("about")}
              className="mt-7 inline-flex items-center gap-1.5 text-sm font-semibold text-brand transition-all hover:gap-3"
            >
              بیشتر بدانید
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="relative mx-auto max-w-md text-brand/40">
              <div className="relative overflow-hidden bg-mist/60">
                <IwanPattern
                  className="absolute inset-0 h-full w-full text-brand opacity-70"
                  fill="#F6F8F8"
                  height={520}
                  baseH={120}
                />
                <div className="relative flex flex-col items-center gap-4 px-8 pb-12 pt-16 text-center">
                  <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/90 shadow-[0_10px_30px_-18px_rgba(35,31,32,0.35)]">
                    <ArchGlyph className="h-9 w-7 text-brand" aria-hidden="true" />
                  </span>
                  <p className="text-lg font-extrabold text-ink">
                    «{INSTITUTE.slogan}»
                  </p>
                  <p className="max-w-[260px] text-[13px] leading-7 text-ink-soft">
                    هنر | اندیشه | گفتگو
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}

/* ================= فعالیت‌ها ================= */

function ActivitiesGrid({ navigate }: { navigate: (r: RouteKey) => void }) {
  return (
    <section
      id="activities"
      className="scroll-mt-24 border-y border-line bg-mist/50 py-16 lg:py-24"
    >
      <Container>
        <SectionHeading
          eyebrow="فعالیت‌ها"
          title="فعالیت‌های مؤسسه"
          description="از نگارخانه و آتلیه تا نشست‌ها، کارگاه‌ها، نمایشگاه‌ها و مقالات؛ حوزه‌هایی که مؤسسه در آن‌ها میزبان هنر است."
        />
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {ACTIVITIES.map((a, i) => (
            <Reveal key={a.route} delay={(i % 3) * 0.08} className="h-full">
              <ActivityCard activity={a} index={i} onOpen={navigate} />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

/* ================= مصاحبه با هنرمندان گیلان ================= */

function InterviewsBand({ navigate }: { navigate: (r: RouteKey) => void }) {
  return (
    <section className="py-16 lg:py-24">
      <Container>
        <SectionHeading
          eyebrow="هنرمندان"
          title={INTERVIEWS.title}
          description={INTERVIEWS.lead}
          action={
            <button
              type="button"
              onClick={() => navigate("artists")}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand transition-all hover:gap-3"
            >
              بخش هنرمندان
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
          }
        />
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {INTERVIEWS.upcoming.map((label, i) => (
            <Reveal key={label} delay={i * 0.08} className="h-full">
              <InterviewCard label={label} />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

/* ================= آخرین رویدادها ================= */

function EventsBand({ navigate }: { navigate: (r: RouteKey) => void }) {
  return (
    <section className="border-y border-line bg-mist/50 py-16 lg:py-24">
      <Container>
        <SectionHeading
          eyebrow="رویدادها"
          title="آخرین رویدادها"
          description="تازه‌ترین رویدادها و اطلاعیه‌های مؤسسه؛ تاریخ و جزئیات هر رویداد هم‌زمان با نهایی‌شدن برنامه اعلام می‌شود."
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
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {EVENTS.slice(0, 3).map((e, i) => (
            <Reveal key={e.title} delay={i * 0.08} className="h-full">
              <EventCard item={e} />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

/* ================= نوار تماس ================= */

function ContactStrip({ navigate }: { navigate: (r: RouteKey) => void }) {
  return (
    <section className="py-16 lg:py-24">
      <Container>
        <Reveal>
          <div className="mx-auto max-w-2xl text-center text-brand/40">
            <div className="rounded-t-[999px] border-x border-t border-brand/30 bg-mist/50 px-6 pb-10 pt-16">
              <ArchGlyph className="mx-auto h-7 w-5 text-gold" aria-hidden="true" />
              <h2 className="mt-5 text-2xl font-bold text-ink md:text-3xl">
                در تماس باشیم
              </h2>
              <p className="mx-auto mt-4 max-w-md text-[15px] leading-8 text-ink-soft">
                راه‌های ارتباطی مؤسسه به‌زودی از همین صفحه اعلام می‌شود؛ خرسندیم
                که گفت‌وگو را آغاز کنیم.
              </p>
              <button
                type="button"
                onClick={() => navigate("contact")}
                className="mt-7 inline-flex h-11 items-center gap-2 rounded-full bg-brand px-7 text-sm font-semibold text-white shadow-[0_14px_30px_-14px_rgba(50,112,126,0.6)] transition-colors hover:bg-brand-deep"
              >
                تماس با ما
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <div className="mt-5 flex justify-center">
                <SoonChip label="اطلاعات تماس به‌زودی" />
              </div>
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
      <TriadBand />
      <AboutTeaser navigate={navigate} />
      <ActivitiesGrid navigate={navigate} />
      <InterviewsBand navigate={navigate} />
      <EventsBand navigate={navigate} />
      <ContactStrip navigate={navigate} />
    </>
  );
}

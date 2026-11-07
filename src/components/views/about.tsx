"use client";

import Image from "next/image";
import { BookOpen, Compass, Feather, Gem, HeartHandshake, Info, Telescope } from "lucide-react";
import { INSTITUTE } from "@/lib/content";
import { PageHeader } from "@/components/site/page-header";
import { Container } from "@/components/site/container";
import { Reveal } from "@/components/site/reveal";
import { SectionHeading } from "@/components/site/section-heading";
import { ArchGlyph, ArchOutline } from "@/components/site/arch";

const VALUES = [
  {
    icon: Gem,
    title: "اصالت",
    text: "احترام به ریشه‌ها و الگوهای اصیل هنر ایرانی.",
  },
  {
    icon: Feather,
    title: "آرامش",
    text: "فضایی ساده، صادق و دور از شلوغی برای زیستن هنر.",
  },
  {
    icon: BookOpen,
    title: "آموختن",
    text: "مسیری گام‌به‌گام، همراه‌محور و صبورانه برای هنرجویان.",
  },
  {
    icon: HeartHandshake,
    title: "بهاشتن",
    text: "زمینه‌سازی برای دیده‌شدن آثار و هنرمندان.",
  },
];

export function AboutView() {
  return (
    <>
      <PageHeader
        eyebrow="درباره مؤسسه"
        title="ایوان فرود هنر؛ فضایی برای رویش"
        lead="آشنایی با نگاه، باورها و مسیر مؤسسه فرهنگی و هنری ایوان فرود هنر."
      />

      {/* Story + image */}
      <section className="py-16 lg:py-20">
        <Container>
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <Reveal>
              <SectionHeading
                eyebrow="نگاه ما"
                title="الهام‌گرفته از ایوانِ معماری ایرانی"
              />
              <div className="mt-5 space-y-5 text-[15px] leading-9 text-ink-soft">
                <p>
                  ایوان در معماری ایرانی، فضایی میانی است؛ میان درون و بیرون،
                  سکون و گذر. {INSTITUTE.shortName} همین کهن‌الگو را سرلوحه کار
                  خود قرار داده است: بستری که در آن هنر، آموزش و فرهنگ به هم
                  می‌رسند و هر سه به آرامی ریشه می‌دهند و رشد می‌کنند.
                </p>
                <p>
                  ما آموزش هنر را افزون بر انتقال مهارت، فرایندی برای پرورش نگاه
                  و ذوق می‌دانیم؛ ازاین‌رو دوره‌ها و برنامه‌هایمان با تواضع در
                  برابر سنت و کنجکاوی در برابر تجربه‌های تازه طراحی می‌شوند.
                </p>
              </div>
            </Reveal>
            <Reveal delay={0.1} className="relative">
              <div className="relative mx-auto aspect-[3/4] max-w-[420px]">
                <div className="absolute inset-0 arch-mask overflow-hidden bg-mist">
                  <Image
                    src="/images/about.jpg"
                    alt="آتلیه هنری با سایه طاق پنجره"
                    fill
                    sizes="(max-width: 1024px) 90vw, 420px"
                    className="object-cover"
                  />
                </div>
                <ArchOutline
                  className="absolute -bottom-5 -start-5 h-[calc(100%+40px)] w-[calc(100%+40px)] text-gold/70"
                  strokeWidth={1.4}
                />
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* Mission & vision */}
      <section className="border-y border-line bg-mist/60 py-16 lg:py-20">
        <Container>
          <div className="grid gap-6 md:grid-cols-2">
            <Reveal>
              <div className="flex h-full flex-col gap-4 rounded-3xl border border-line bg-white p-8">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-soft text-brand">
                  <Compass className="h-5.5 w-5.5" aria-hidden="true" />
                </span>
                <h3 className="text-lg font-bold text-ink">مأموریت ما</h3>
                <p className="text-[15px] leading-9 text-ink-soft">
                  فراهم‌کردن بستری اصیل و آرام برای آموزش، آفرینش و گسترش هنر و
                  فرهنگ ایرانی؛ جایی که هر فرد، در هر سطحی از آشنایی با هنر،
                  بتواند مسیر خود را پیدا کند.
                </p>
              </div>
            </Reveal>
            <Reveal delay={0.08}>
              <div className="flex h-full flex-col gap-4 rounded-3xl border border-line bg-white p-8">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gold-soft text-gold-deep">
                  <Telescope className="h-5.5 w-5.5" aria-hidden="true" />
                </span>
                <h3 className="text-lg font-bold text-ink">چشم‌انداز ما</h3>
                <p className="text-[15px] leading-9 text-ink-soft">
                  کمک به زیستنی هنرمندانه‌تر در جامعه؛ جایی که هنر بخشی از زندگی
                  روزمره است و آفرینش‌های اصیل، پلی میان نسل‌ها و ریشه‌ها
                  می‌شوند.
                </p>
              </div>
            </Reveal>
          </div>

          {/* Values */}
          <div className="mt-14">
            <SectionHeading
              eyebrow="ارزش‌ها"
              title="چهار باور که راه ما را روشن می‌کنند"
              align="center"
            />
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {VALUES.map((v, i) => (
                <Reveal key={v.title} delay={i * 0.07}>
                  <div className="flex h-full flex-col items-center gap-3 rounded-2xl border border-line bg-white p-6 text-center transition-all duration-300 hover:-translate-y-1 hover:border-brand/25 hover:shadow-card-hover">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-mist text-brand">
                      <v.icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h4 className="font-bold text-ink">{v.title}</h4>
                    <p className="text-[13px] leading-7 text-ink-soft">{v.text}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* Placeholder notice */}
      <section className="py-14">
        <Container>
          <Reveal>
            <div className="flex items-start gap-4 rounded-2xl border-2 border-dashed border-line bg-mist/40 p-6 sm:p-8">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-gold-deep">
                <Info className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-bold text-ink">اطلاعات تکمیلی</h3>
                <p className="mt-2 max-w-2xl text-[13px] leading-8 text-ink-soft">
                  تاریخچه مؤسسه، معرفی مسئولان و اساتید و سوابق فعالیت‌ها پس از
                  تکمیل و تأیید اطلاعات، به‌زودی در همین صفحه منتشر می‌شود.
                </p>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  );
}

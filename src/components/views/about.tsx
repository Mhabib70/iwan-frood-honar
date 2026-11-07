"use client";

import { BookOpen, Compass, Feather, Gem, HeartHandshake, Telescope } from "lucide-react";
import { INSTITUTE } from "@/lib/content";
import { PageHeader } from "@/components/site/page-header";
import { Container } from "@/components/site/container";
import { Reveal } from "@/components/site/reveal";
import { SectionHeading } from "@/components/site/section-heading";
import { ArchCard, ArchPanel } from "@/components/site/arch";
import { IwanPattern } from "@/components/site/iwan-pattern";
import { InfoPanel } from "@/components/site/cards";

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
        eyebrow="درباره ما"
        title="درباره ایوان فرود هنر"
        lead="آشنایی با نگاه، باورها و مسیر مؤسسه فرهنگی و هنری ایوان فرود هنر."
      />

      {/* روایت + الگوی ایوانی */}
      <section className="py-16 lg:py-20">
        <Container>
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <Reveal>
              <SectionHeading
                eyebrow="نگاه ما"
                title="ایوان؛ آستانه‌ای برای دیدن و اندیشیدن"
              />
              <div className="mt-5 space-y-5 text-[15px] leading-9 text-ink-soft">
                <p>
                  ایوان در فرهنگ ایرانی، فضایی میانی است؛ میان درون و بیرون،
                  سکون و گذر. {INSTITUTE.shortName} همین کهن‌الگو را سرلوحه کار
                  خود قرار داده است: بستری که در آن هنر، اندیشه و گفت‌وگو به هم
                  می‌رسند و هر سه به آرامی ریشه می‌دهند و رشد می‌کنند.
                </p>
                <p>
                  ما هنر را افزون بر انتقال مهارت، فرایندی برای پرورش نگاه و ذوق
                  می‌دانیم؛ ازاین‌رو فعالیت‌هایمان — از نگارخانه و آتلیه تا
                  نشست‌ها و نمایشگاه‌ها — با تواضع در برابر سنت و کنجکاوی در
                  برابر تجربه‌های تازه چیده می‌شوند.
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.1}>
              <div className="relative mx-auto max-w-md text-brand/40">
                <div className="relative overflow-hidden bg-mist/60">
                  <IwanPattern
                    className="absolute inset-0 h-full w-full text-brand opacity-70"
                    fill="#F6F8F8"
                    height={560}
                    baseH={128}
                  />
                  <div className="relative flex flex-col items-center gap-4 px-8 pb-14 pt-20 text-center">
                    <p className="text-lg font-extrabold text-ink">
                      «{INSTITUTE.slogan}»
                    </p>
                    <p className="max-w-[280px] text-[13px] leading-7 text-ink-soft">
                      بستری برای دیدن، اندیشیدن و گفتگو برای هنر
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* مأموریت و چشم‌انداز — پنل‌های ایوانی */}
      <section className="border-y border-line bg-mist/50 py-16 lg:py-20">
        <Container>
          <div className="grid gap-8 md:grid-cols-2 lg:gap-10">
            <Reveal>
              <ArchPanel
                className="h-full text-brand/35"
                bodyClassName="border-brand/30 bg-white/60 px-7 py-9 sm:px-9"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-soft text-brand">
                  <Compass className="h-5.5 w-5.5" aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-lg font-bold text-ink">مأموریت ما</h3>
                <p className="mt-3 text-[15px] leading-9 text-ink-soft">
                  فراهم‌کردن بستری اصیل و آرام برای دیدن، اندیشیدن و گفت‌وگو
                  درباره هنر؛ جایی که هر فرد، در هر سطحی از آشنایی با هنر،
                  بتواند مسیر خود را پیدا کند.
                </p>
              </ArchPanel>
            </Reveal>
            <Reveal delay={0.08}>
              <ArchPanel
                className="h-full text-brand/35"
                bodyClassName="border-brand/30 bg-white/60 px-7 py-9 sm:px-9"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gold-soft text-gold-deep">
                  <Telescope className="h-5.5 w-5.5" aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-lg font-bold text-ink">چشم‌انداز ما</h3>
                <p className="mt-3 text-[15px] leading-9 text-ink-soft">
                  کمک به زیستنی هنرمندانه‌تر در جامعه؛ جایی که هنر بخشی از زندگی
                  روزمره است و آفرینش‌های اصیل، پلی میان نسل‌ها و ریشه‌ها
                  می‌شوند.
                </p>
              </ArchPanel>
            </Reveal>
          </div>

          {/* ارزش‌ها — کارت‌های ایوانی */}
          <div className="mt-16">
            <SectionHeading
              eyebrow="ارزش‌ها"
              title="چهار باور که راه ما را روشن می‌کنند"
              align="center"
            />
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {VALUES.map((v, i) => (
                <Reveal key={v.title} delay={i * 0.07} className="h-full">
                  <div className="group h-full">
                    <ArchCard
                      className="text-brand/30 transition-colors duration-300 group-hover:text-brand/70"
                      glyph={
                        <span className="flex h-9 w-9 items-center justify-center rounded-full border border-current bg-white text-brand/80">
                          <v.icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                      }
                    >
                      <h4 className="text-center font-bold text-ink sm:text-start">
                        {v.title}
                      </h4>
                      <p className="mt-2 text-[13px] leading-7 text-ink-soft">
                        {v.text}
                      </p>
                    </ArchCard>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* اعلان جای‌نگهدار */}
      <section className="py-14">
        <Container>
          <Reveal>
            <InfoPanel title="اطلاعات تکمیلی">
              تاریخچه مؤسسه، معرفی مسئولان و هنرمندان و سوابق فعالیت‌ها پس از
              تکمیل و تأیید اطلاعات، به‌زودی در همین صفحه منتشر می‌شود.
            </InfoPanel>
          </Reveal>
        </Container>
      </section>
    </>
  );
}

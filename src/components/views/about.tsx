"use client";

import { INSTITUTE } from "@/lib/content";
import { PageHeader } from "@/components/site/page-header";
import { Container } from "@/components/site/container";
import { Reveal } from "@/components/site/reveal";
import { SectionHeading } from "@/components/site/section-heading";
import { IwanPattern } from "@/components/site/iwan-pattern";
import { InfoPanel } from "@/components/site/cards";

export function AboutView() {
  return (
    <>
      <PageHeader
        eyebrow="درباره ما"
        title="درباره ایوان فرود هنر"
        lead="آشنایی با نگاه و مسیر مؤسسه فرهنگی و هنری ایوان فرود هنر."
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

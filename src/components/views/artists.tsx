"use client";

import { INTERVIEWS } from "@/lib/content";
import { useSiteData } from "@/lib/use-site-data";
import { PageHeader } from "@/components/site/page-header";
import { Container } from "@/components/site/container";
import { Reveal } from "@/components/site/reveal";
import { InterviewCard, InfoPanel } from "@/components/site/cards";

/** بخش هنرمندان — مصاحبه با هنرمندان گیلان */
export function ArtistsView() {
  /* مصاحبه‌های منتشرشده از پنل مدیریت؛ تا پیش از نخستین انتشار، جای‌نگهدارهای «به‌زودی» */
  const data = useSiteData();
  const interviews = data?.interviews ?? [];

  return (
    <>
      <PageHeader
        eyebrow="هنرمندان"
        title={INTERVIEWS.title}
        lead={INTERVIEWS.lead}
      />

      <section className="py-14 lg:py-20">
        <Container>
          <Reveal>
            <div className="max-w-3xl space-y-5 text-[15px] leading-9 text-ink-soft">
              {INTERVIEWS.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </Reveal>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {interviews.length > 0
              ? interviews.map((it, i) => (
                  <Reveal key={it.id} delay={i * 0.08} className="h-full">
                    <InterviewCard
                      label={it.title}
                      subtitle={it.artist ? `گفت‌وگو با ${it.artist}` : undefined}
                      published
                    />
                  </Reveal>
                ))
              : INTERVIEWS.upcoming.map((label, i) => (
                  <Reveal key={label} delay={i * 0.08} className="h-full">
                    <InterviewCard label={label} />
                  </Reveal>
                ))}
          </div>

          <Reveal className="mt-14">
            <InfoPanel title="انتشار مصاحبه‌ها">
              {INTERVIEWS.note}
            </InfoPanel>
          </Reveal>
        </Container>
      </section>
    </>
  );
}

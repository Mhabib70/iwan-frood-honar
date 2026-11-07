"use client";

import { INTERVIEWS } from "@/lib/content";
import { PageHeader } from "@/components/site/page-header";
import { Container } from "@/components/site/container";
import { Reveal } from "@/components/site/reveal";
import { InterviewCard, InfoPanel } from "@/components/site/cards";

/** بخش هنرمندان — مصاحبه با هنرمندان گیلان */
export function ArtistsView() {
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
            {INTERVIEWS.upcoming.map((label, i) => (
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

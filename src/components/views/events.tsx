"use client";

import { EVENTS } from "@/lib/content";
import { toEventList, useSiteData } from "@/lib/use-site-data";
import { PageHeader } from "@/components/site/page-header";
import { Container } from "@/components/site/container";
import { Reveal } from "@/components/site/reveal";
import { EventCard, InfoPanel } from "@/components/site/cards";

/** آخرین رویدادها */
export function EventsView() {
  /* رویدادهای پویا از پنل مدیریت؛ در نبودِ آن، محتوای ثابت */
  const data = useSiteData();
  const events = toEventList(data, EVENTS);

  return (
    <>
      <PageHeader
        eyebrow="رویدادها"
        title="آخرین رویدادها"
        lead="تازه‌ترین رویدادها و اطلاعیه‌های مؤسسه؛ تاریخ و جزئیات دقیق هر رویداد، هم‌زمان با نهایی‌شدن برنامه فصلی منتشر می‌شود."
      />

      <section className="py-14 lg:py-20">
        <Container>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {events.map((e, i) => (
              <Reveal key={e.title} delay={i * 0.07} className="h-full">
                <EventCard item={e} />
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-14">
            <InfoPanel title="برنامه کامل رویدادها">
              جزئیات کامل رویدادها — شامل زمان، مکان و شیوه شرکت — پس از
              نهایی‌شدن برنامه فصلی، در همین بخش اعلام می‌شود.
            </InfoPanel>
          </Reveal>
        </Container>
      </section>
    </>
  );
}

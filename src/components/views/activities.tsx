"use client";

import { ArrowLeft } from "lucide-react";
import { ACTIVITIES, getActivity, type Activity, type RouteKey } from "@/lib/content";
import { PageHeader } from "@/components/site/page-header";
import { Container } from "@/components/site/container";
import { Reveal } from "@/components/site/reveal";
import { SectionHeading } from "@/components/site/section-heading";
import { ArchPanel } from "@/components/site/arch";
import { InfoPanel } from "@/components/site/cards";
import { SoonChip } from "@/components/site/chips";

/** الگوی مشترک شش صفحه‌ی فعالیت‌ها */
export function ActivityView({
  route,
  navigate,
}: {
  route: RouteKey;
  navigate: (r: RouteKey) => void;
}) {
  const activity = getActivity(route);
  if (!activity) return null;
  const others = ACTIVITIES.filter((a) => a.route !== route);

  return (
    <>
      <PageHeader
        eyebrow="فعالیت‌ها"
        title={activity.title}
        lead={activity.lead}
      />

      {/* معرفی */}
      <section className="py-14 lg:py-18">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[1.25fr_0.75fr] lg:gap-14">
            <Reveal>
              <p className="text-sm font-semibold text-gold-deep">
                {activity.tagline}
              </p>
              <div className="mt-5 space-y-5 text-[15px] leading-9 text-ink-soft">
                {activity.paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </Reveal>

            <Reveal delay={0.1}>
              <ArchPanel
                className="text-brand/35"
                bodyClassName="border-brand/30 bg-mist/50 px-6 py-7"
              >
                <h2 className="text-sm font-bold text-ink">
                  محورهای {activity.title}
                </h2>
                <ul className="mt-4 space-y-2.5">
                  {activity.focus.map((f) => (
                    <li
                      key={f}
                      className="flex items-center gap-2.5 text-[13px] font-medium text-ink-soft"
                    >
                      <span
                        aria-hidden="true"
                        className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-gold"
                      />
                      {f}
                    </li>
                  ))}
                </ul>
                <div className="mt-6 border-t border-line pt-5">
                  <SoonChip label={activity.placeholder} />
                </div>
              </ArchPanel>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* اعلان جای‌نگهدار */}
      <section className="pb-14">
        <Container>
          <Reveal>
            <InfoPanel title="برنامه و جزئیات">
              {activity.placeholder} جزئیات کامل هر برنامه — زمان، موضوع و
              شیوه همراهی — پس از نهایی‌شدن، در همین صفحه منتشر می‌شود.
            </InfoPanel>
          </Reveal>
        </Container>
      </section>

      {/* سایر فعالیت‌ها */}
      <section className="border-t border-line bg-mist/50 py-14">
        <Container>
          <SectionHeading
            eyebrow="فعالیت‌ها"
            title="سایر فعالیت‌های مؤسسه"
            align="center"
          />
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            {others.map((a) => (
              <Reveal key={a.route} delay={0.05}>
                <ActivityLink activity={a} navigate={navigate} />
              </Reveal>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}

function ActivityLink({
  activity,
  navigate,
}: {
  activity: Activity;
  navigate: (r: RouteKey) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => navigate(activity.route)}
      className="group inline-flex h-11 items-center gap-2.5 rounded-full border border-brand/25 bg-white px-5 text-sm font-semibold text-ink transition-colors hover:border-brand/50 hover:text-brand"
    >
      {activity.title}
      <ArrowLeft
        className="h-4 w-4 text-brand transition-transform group-hover:-translate-x-0.5"
        aria-hidden="true"
      />
    </button>
  );
}

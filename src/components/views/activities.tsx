"use client";

import { ArrowLeft } from "lucide-react";
import { ACTIVITIES, getActivity, type Activity, type RouteKey } from "@/lib/content";
import { toActivityList, useSiteData } from "@/lib/use-site-data";
import { PageHeader } from "@/components/site/page-header";
import { Container } from "@/components/site/container";
import { Reveal } from "@/components/site/reveal";
import { SectionHeading } from "@/components/site/section-heading";
import { InfoPanel } from "@/components/site/cards";

/** الگوی مشترک شش صفحه‌ی فعالیت‌ها */
export function ActivityView({
  route,
  navigate,
}: {
  route: RouteKey;
  navigate: (r: RouteKey) => void;
}) {
  /* محتوای پویا از پنل مدیریت؛ در نبودِ آن، محتوای ثابت */
  const data = useSiteData();
  const activity =
    data?.activities.find((a) => `activities/${a.slug}` === route) ??
    getActivity(route);
  if (!activity) return null;
  const others = toActivityList(data, ACTIVITIES).filter((a) => a.route !== route);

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
          <Reveal className="max-w-3xl">
            <p className="text-sm font-semibold text-gold-deep">
              {activity.tagline}
            </p>
            <div className="mt-5 space-y-5 text-[15px] leading-9 text-ink-soft">
              {activity.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </Reveal>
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

"use client";

import { NEWS } from "@/lib/content";
import { PageHeader } from "@/components/site/page-header";
import { Container } from "@/components/site/container";
import { Reveal } from "@/components/site/reveal";
import { NewsCard } from "@/components/site/cards";

export function NewsView() {
  return (
    <>
      <PageHeader
        eyebrow="اخبار و مقالات"
        title="اخبار مؤسسه و یادداشت‌های هنری"
        lead="رویدادنگاری فعالیت‌های مؤسسه و یادداشت‌هایی درباره هنر، آموزش و فرهنگ ایرانی؛ تاریخ انتشار و متن کامل، به‌زودی در همین صفحه ارائه می‌شود."
      />

      <section className="py-14 lg:py-20">
        <Container>
          <div className="grid gap-6 sm:grid-cols-2">
            {NEWS.map((n, i) => (
              <Reveal key={n.title} delay={(i % 2) * 0.07} className="h-full">
                <NewsCard item={n} className="h-full" />
              </Reveal>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}

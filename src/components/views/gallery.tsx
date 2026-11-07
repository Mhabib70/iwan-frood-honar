"use client";

import { Play } from "lucide-react";
import { GALLERY } from "@/lib/content";
import { PageHeader } from "@/components/site/page-header";
import { Container } from "@/components/site/container";
import { Reveal } from "@/components/site/reveal";
import { GalleryTile } from "@/components/site/cards";
import { SoonChip } from "@/components/site/chips";
import { ArchGlyph } from "@/components/site/arch";

export function GalleryView() {
  return (
    <>
      <PageHeader
        eyebrow="گالری"
        title="گنجینه تصاویر مؤسسه"
        lead="گوشه‌هایی از معماری، آثار و کارگاه‌ها. تصاویر این بخش نمونه‌های نخست وب‌سایت‌اند و به‌تدریج با تصاویر واقعی فضاها و آثار مؤسسه به‌روزرسانی می‌شوند."
      />

      <section className="py-14 lg:py-20">
        <Container>
          <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3">
            {GALLERY.map((g, i) => (
              <Reveal key={g.image + g.label} delay={(i % 3) * 0.06}>
                <GalleryTile item={g} />
              </Reveal>
            ))}

            {/* Video placeholder */}
            <Reveal delay={0.1}>
              <div className="flex aspect-square flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed border-line bg-mist/50 p-6 text-center">
                <span className="relative flex h-16 w-16 items-center justify-center rounded-full border border-line bg-white text-brand shadow-sm">
                  <Play className="h-6 w-6 -scale-x-100" aria-hidden="true" />
                  <ArchGlyph className="absolute -top-7 h-5 w-4 text-gold/70" />
                </span>
                <div>
                  <p className="text-sm font-bold text-ink">ویدیوهای مؤسسه</p>
                  <p className="mt-1 text-xs leading-6 text-ink-soft">
                    کلیپ‌های معرفی فضاها، کارگاه‌ها و رویدادها
                  </p>
                </div>
                <SoonChip label="به‌زودی" />
              </div>
            </Reveal>
          </div>
        </Container>
      </section>
    </>
  );
}

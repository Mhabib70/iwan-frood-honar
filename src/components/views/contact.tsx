"use client";

import { Clock3, Instagram, Linkedin, Mail, MapPin, Phone, Send } from "lucide-react";
import { CONTACT, INSTITUTE } from "@/lib/content";
import { PageHeader } from "@/components/site/page-header";
import { Container } from "@/components/site/container";
import { Reveal } from "@/components/site/reveal";
import { ArchPanel } from "@/components/site/arch";
import { SoonChip } from "@/components/site/chips";
import { ArchFrieze } from "@/components/site/iwan-pattern";

const CHANNEL_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  phone: Phone,
  email: Mail,
  address: MapPin,
  hours: Clock3,
};

/** تماس با ما */
export function ContactView() {
  return (
    <>
      <PageHeader
        eyebrow="تماس با ما"
        title="تماس با ایوان فرود هنر"
        lead={CONTACT.lead}
      />

      <section className="py-14 lg:py-20">
        <Container>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {CONTACT.channels.map((c, i) => {
              const Icon = CHANNEL_ICONS[c.key] ?? Phone;
              return (
                <Reveal key={c.key} delay={i * 0.07} className="h-full">
                  <div className="group h-full text-brand/30 transition-colors duration-300 group-hover:text-brand/60">
                    <ArchPanel
                      className="h-full"
                      bodyClassName="border-brand/30 bg-white/70 px-5 py-7 text-center"
                    >
                      <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-brand-soft text-brand">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <h2 className="mt-4 font-bold text-ink">{c.label}</h2>
                      <p className="mt-2 text-xs leading-6 text-ink-soft">
                        {c.note}
                      </p>
                      <div className="mt-4 flex justify-center">
                        <SoonChip />
                      </div>
                    </ArchPanel>
                  </div>
                </Reveal>
              );
            })}
          </div>

          {/* شبکه‌های اجتماعی */}
          <Reveal className="mt-14">
            <div className="relative overflow-hidden text-brand/40">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-9 overflow-hidden opacity-45">
                <ArchFrieze className="h-full w-full" fill="#FFFFFF" />
              </div>
              <div className="relative border border-line bg-mist/40 px-6 py-12 text-center">
                <h2 className="font-bold text-ink">همراه ما</h2>
                <div className="mt-5 flex items-center justify-center gap-3">
                  {[
                    { icon: Instagram, label: "اینستاگرام" },
                    { icon: Send, label: "تلگرام" },
                    { icon: Linkedin, label: "لینکدین" },
                  ].map(({ icon: Icon, label }) => (
                    <span
                      key={label}
                      title={`${label} — به‌زودی`}
                      aria-label={`${label} — به‌زودی`}
                      className="flex h-11 w-11 cursor-default items-center justify-center rounded-full border border-line bg-white text-ink-soft/70"
                    >
                      <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                    </span>
                  ))}
                </div>
                <p className="mx-auto mt-4 max-w-md text-[13px] leading-7 text-ink-soft">
                  {CONTACT.socialsNote}
                </p>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  );
}

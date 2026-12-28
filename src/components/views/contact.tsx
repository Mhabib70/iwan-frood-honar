"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Clock3,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Send,
} from "lucide-react";
import { CONTACT, INSTITUTE } from "@/lib/content";
import { useSiteData } from "@/lib/use-site-data";
import { PageHeader } from "@/components/site/page-header";
import { Container } from "@/components/site/container";
import { Reveal } from "@/components/site/reveal";
import { ArchPanel } from "@/components/site/arch";
import { SoonChip } from "@/components/site/chips";
import { ArchFrieze } from "@/components/site/iwan-pattern";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const CHANNEL_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  phone: Phone,
  email: Mail,
  address: MapPin,
  hours: Clock3,
};

const LTR_KEYS = new Set(["phone", "email"]);

const STATIC_NOTES: Record<string, string> = Object.fromEntries(
  CONTACT.channels.map((c) => [c.key, c.note])
);

/** فرم تماس — پیام در صندوق پنل مدیریت ثبت می‌شود */
function ContactForm() {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSending(true);
    try {
      const res = await fetch("/api/public/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, contact, message }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        setError(body.error || "ارسال پیام ناموفق بود.");
        return;
      }
      setDone(true);
    } catch {
      setError("خطای شبکه؛ دوباره تلاش کنید.");
    } finally {
      setSending(false);
    }
  };

  if (done) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-brand/30 bg-white px-6 py-12 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-soft text-brand">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </span>
        <h3 className="mt-4 font-bold text-ink">پیام شما ثبت شد</h3>
        <p className="mt-2 max-w-md text-[13px] leading-7 text-ink-soft">
          از همراهی شما سپاسگزاریم؛ پیام شما در دسترس مدیران مؤسسه است و در
          نخستین فرصت پاسخ داده می‌شود.
        </p>
        <button
          type="button"
          onClick={() => {
            setName("");
            setContact("");
            setMessage("");
            setDone(false);
          }}
          className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-brand transition-all hover:gap-3"
        >
          ارسال پیام دیگر
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="rounded-2xl border border-line bg-white px-6 py-8 sm:px-8"
    >
      <h3 className="font-bold text-ink">ارسال پیام به مؤسسه</h3>
      <p className="mt-2 text-[13px] leading-7 text-ink-soft">
        پرسش، پیشنهاد یا همکاری‌تان را بنویسید؛ پیام مستقیم به دست مدیران مؤسسه
        می‌رسد.
      </p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="cf-name" className="text-[13px] font-semibold text-ink">
            نام و نام خانوادگی
          </label>
          <Input
            id="cf-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            maxLength={80}
            className="h-11 border-line bg-white"
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="cf-contact" className="text-[13px] font-semibold text-ink">
            تلفن یا رایانامه
          </label>
          <Input
            id="cf-contact"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            required
            maxLength={120}
            className="h-11 border-line bg-white"
          />
        </div>
      </div>
      <div className="mt-4 space-y-2">
        <label htmlFor="cf-message" className="text-[13px] font-semibold text-ink">
          متن پیام
        </label>
        <Textarea
          id="cf-message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          maxLength={2000}
          rows={5}
          className="border-line bg-white leading-7"
        />
      </div>
      {error ? (
        <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[13px] text-red-700">
          {error}
        </p>
      ) : null}
      <div className="mt-6 flex items-center justify-between gap-4">
        <p className="text-[11px] leading-5 text-ink-soft/70">
          پاسخ‌گویی در ساعات کاری مؤسسه انجام می‌شود.
        </p>
        <Button
          type="submit"
          disabled={sending || !name.trim() || !contact.trim() || !message.trim()}
          className="h-11 bg-brand text-white hover:bg-brand/90"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          {sending ? "در حال ارسال…" : "ارسال پیام"}
        </Button>
      </div>
    </form>
  );
}

/** تماس با ما */
export function ContactView() {
  /* راه‌های تماس پویا از پنل مدیریت؛ مقدار خالی یعنی «به‌زودی» */
  const data = useSiteData();
  const channels = data?.channels.length ? data.channels : CONTACT.channels;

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
            {channels.map((c, i) => {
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
                      {c.value ? (
                        <p
                          dir={LTR_KEYS.has(c.key) ? "ltr" : undefined}
                          className="mt-2 break-words text-[13px] font-semibold leading-7 text-ink"
                        >
                          {c.value}
                        </p>
                      ) : (
                        <>
                          <p className="mt-2 text-xs leading-6 text-ink-soft">
                            {STATIC_NOTES[c.key] ?? "به‌زودی اعلام می‌شود."}
                          </p>
                          <div className="mt-4 flex justify-center">
                            <SoonChip />
                          </div>
                        </>
                      )}
                    </ArchPanel>
                  </div>
                </Reveal>
              );
            })}
          </div>

          {/* فرم تماس — پیام‌ها به صندوق پنل مدیریت می‌روند */}
          <Reveal className="mt-14">
            <ContactForm />
          </Reveal>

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

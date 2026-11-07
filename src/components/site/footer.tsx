"use client";

import { Instagram, Linkedin, Mail, MapPin, Phone, Send } from "lucide-react";
import { INSTITUTE, NAV_ITEMS, type RouteKey } from "@/lib/content";
import { Container } from "./container";
import { LogoMark } from "./logo";
import { SoonChip } from "./chips";
import { useInquiry } from "./inquiry";

interface FooterProps {
  navigate: (r: RouteKey) => void;
}

export function Footer({ navigate }: FooterProps) {
  const inquiry = useInquiry();

  return (
    <footer className="mt-auto border-t border-line bg-mist pb-[env(safe-area-inset-bottom)]">
      <Container className="py-12 lg:py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <LogoMark className="h-11 w-11" />
              <div className="leading-tight">
                <p className="text-[15px] font-extrabold text-ink">
                  {INSTITUTE.shortName}
                </p>
                <p className="text-[11px] font-medium text-ink-soft">
                  مؤسسه فرهنگی و هنری
                </p>
              </div>
            </div>
            <p className="text-sm font-semibold text-brand">
              «{INSTITUTE.slogan}»
            </p>
            <p className="max-w-xs text-[13px] leading-7 text-ink-soft">
              فضایی برای آموزش، آفرینش و گسترش فعالیت‌های فرهنگی و هنری، با
              نگاهی به ریشه‌ها و افقی رو به آینده.
            </p>
          </div>

          {/* Quick links */}
          <nav aria-label="پیوندهای سریع" className="space-y-4">
            <h3 className="text-sm font-bold text-ink">دسترسی سریع</h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-1">
              {NAV_ITEMS.map((item) => (
                <li key={item.key}>
                  <button
                    type="button"
                    onClick={() => navigate(item.key)}
                    className="text-[13px] font-medium text-ink-soft transition-colors hover:text-brand"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact placeholders */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-ink">راه‌های ارتباطی</h3>
            <ul className="space-y-3">
              <li className="flex items-center gap-2.5 text-[13px] text-ink-soft">
                <Phone className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
                تلفن
                <SoonChip className="ms-auto" />
              </li>
              <li className="flex items-center gap-2.5 text-[13px] text-ink-soft">
                <Mail className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
                رایانامه
                <SoonChip className="ms-auto" />
              </li>
              <li className="flex items-center gap-2.5 text-[13px] text-ink-soft">
                <MapPin className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
                نشانی
                <SoonChip className="ms-auto" />
              </li>
            </ul>
            <button
              type="button"
              onClick={() => inquiry.open()}
              className="inline-flex h-9 items-center rounded-full border border-brand/30 px-4 text-[13px] font-semibold text-brand transition-colors hover:bg-brand hover:text-white"
            >
              ارسال درخواست مشاوره
            </button>
          </div>

          {/* Social placeholders */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-ink">همراه ما</h3>
            <div className="flex items-center gap-3">
              {[
                { icon: Instagram, label: "اینستاگرام" },
                { icon: Send, label: "تلگرام" },
                { icon: Linkedin, label: "لینکدین" },
              ].map(({ icon: Icon, label }) => (
                <span
                  key={label}
                  title={`${label} — به‌زودی`}
                  aria-label={`${label} — به‌زودی`}
                  className="flex h-10 w-10 cursor-default items-center justify-center rounded-full border border-line bg-white text-ink-soft/70"
                >
                  <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
              ))}
            </div>
            <p className="max-w-[220px] text-[13px] leading-7 text-ink-soft">
              صفحات اجتماعی مؤسسه در حال آماده‌سازی است و به‌زودی معرفی
              می‌شوند.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-line pt-6 text-center sm:flex-row sm:text-start">
          <p className="text-xs leading-6 text-ink-soft">
            © ۱۴۰۵ {INSTITUTE.fullName} — کلیه حقوق محفوظ است.
          </p>
          <p className="text-xs leading-6 text-ink-soft">
            نسخه نخست وب‌سایت؛ برخی اطلاعات به‌زودی تکمیل می‌شود.
          </p>
        </div>
      </Container>
    </footer>
  );
}

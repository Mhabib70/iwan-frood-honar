"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Brush,
  CalendarDays,
  ExternalLink,
  Inbox,
  LayoutDashboard,
  LogOut,
  Mic,
  Settings2,
} from "lucide-react";
import { Toaster } from "@/components/ui/sonner";
import { cn } from "@/lib/utils";
import { LogoMark } from "@/components/site/logo";

const NAV = [
  { href: "/admin", label: "داشبورد", icon: LayoutDashboard, exact: true },
  { href: "/admin/activities", label: "فعالیت‌ها", icon: Brush, exact: false },
  { href: "/admin/interviews", label: "مصاحبه‌ها", icon: Mic, exact: false },
  { href: "/admin/events", label: "رویدادها", icon: CalendarDays, exact: false },
  { href: "/admin/messages", label: "پیام‌ها", icon: Inbox, exact: false },
  { href: "/admin/settings", label: "تنظیمات تماس", icon: Settings2, exact: false },
];

/** پوستهٔ پنل: ستون کنار راست (RTL) + محتوا */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [loggingOut, setLoggingOut] = useState(false);

  const logout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } finally {
      window.location.href = "/admin/login";
    }
  };

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <Toaster position="top-center" richColors />

      {/* ستون کنار */}
      <aside className="flex shrink-0 flex-col border-line bg-white lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:border-l">
        <div className="flex items-center gap-3 border-b border-line px-5 py-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#32707E]/10 text-[#32707E]">
            <LogoMark className="h-6 w-6" />
          </span>
          <div>
            <p className="text-sm font-bold text-[#231F20]">پنل مدیریت</p>
            <p className="text-[11px] text-[#231F20]/55">ایوان فرود هنر</p>
          </div>
        </div>

        <nav className="flex flex-row gap-1 overflow-x-auto px-3 py-3 lg:flex-1 lg:flex-col lg:overflow-visible lg:px-3 lg:py-4">
          {NAV.map(({ href, label, icon: Icon, exact }) => {
            const active = exact ? pathname === href : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-[13px] font-semibold transition-colors",
                  active
                    ? "bg-[#32707E] text-white"
                    : "text-[#231F20]/70 hover:bg-[#32707E]/8 hover:text-[#32707E]"
                )}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden border-t border-line px-3 py-3 lg:block">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-[13px] font-semibold text-[#231F20]/70 transition-colors hover:bg-[#32707E]/8 hover:text-[#32707E]"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            مشاهده وب‌سایت
          </Link>
          <button
            type="button"
            onClick={logout}
            disabled={loggingOut}
            className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-[13px] font-semibold text-red-600/90 transition-colors hover:bg-red-50 disabled:opacity-60"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            {loggingOut ? "در حال خروج…" : "خروج از پنل"}
          </button>
        </div>
      </aside>

      {/* نوار عملیات موبایل */}
      <div className="flex items-center justify-between border-b border-line bg-white px-4 py-2 lg:hidden">
        <Link
          href="/"
          target="_blank"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#231F20]/60"
        >
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          مشاهده وب‌سایت
        </Link>
        <button
          type="button"
          onClick={logout}
          disabled={loggingOut}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600/90 disabled:opacity-60"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          {loggingOut ? "…" : "خروج"}
        </button>
      </div>

      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </div>
  );
}

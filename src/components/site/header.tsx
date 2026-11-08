"use client";

import { useRef, useState } from "react";
import { ChevronDown, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  NAV_ITEMS,
  INSTITUTE,
  isActivitiesRoute,
  type RouteKey,
} from "@/lib/content";
import { cn } from "@/lib/utils";
import { Logo, LogoMark } from "./logo";
import { ArchGlyph } from "./arch";

interface HeaderProps {
  route: RouteKey;
  navigate: (r: RouteKey) => void;
}

/** منوی کشویی «فعالیت‌ها» — ظریف و هم‌سو با طراحی کلی */
function ActivitiesMenu({
  route,
  navigate,
  active,
}: {
  route: RouteKey;
  navigate: (r: RouteKey) => void;
  active: boolean;
}) {
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const parent = NAV_ITEMS.find((i) => i.children);

  const enter = () => {
    if (timer.current) clearTimeout(timer.current);
    setOpen(true);
  };
  const leave = () => {
    timer.current = setTimeout(() => setOpen(false), 140);
  };

  return (
    <div
      ref={wrapRef}
      className="relative flex h-full items-stretch"
      onMouseEnter={enter}
      onMouseLeave={leave}
      onBlur={(e) => {
        if (!wrapRef.current?.contains(e.relatedTarget as Node)) {
          setOpen(false);
        }
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
    >
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "relative flex h-full items-center gap-1.5 px-3.5 text-[15px] transition-colors xl:px-4",
          active
            ? "font-bold text-brand"
            : "font-medium text-ink-soft hover:text-brand"
        )}
      >
        {parent?.label}
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "h-4 w-4 transition-transform duration-300",
            open && "rotate-180"
          )}
        />
        <span
          aria-hidden="true"
          className={cn(
            "absolute bottom-0 left-1/2 h-[3px] -translate-x-1/2 rounded-full bg-gold transition-all duration-300",
            active ? "w-7 opacity-100" : "w-0 opacity-0"
          )}
        />
      </button>

      <div
        className={cn(
          "absolute top-full start-0 min-w-56 pt-2 transition-all duration-200",
          open
            ? "visible translate-y-0 opacity-100"
            : "invisible -translate-y-1 opacity-0"
        )}
      >
        <div
          role="menu"
          aria-label={parent?.label}
          className="overflow-hidden rounded-2xl border border-line bg-white/97 py-2 shadow-[0_24px_50px_-30px_rgba(35,31,32,0.3)] backdrop-blur"
        >
          {parent?.children.map((child) => {
            const childActive = route === child.route;
            return (
              <button
                key={child.route}
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  navigate(child.route);
                }}
                aria-current={childActive ? "page" : undefined}
                className={cn(
                  "flex w-full items-center gap-2.5 px-5 py-2.5 text-start text-sm transition-colors",
                  childActive
                    ? "bg-brand-soft/70 font-bold text-brand"
                    : "font-medium text-ink-soft hover:bg-mist hover:text-brand"
                )}
              >
                <ArchGlyph
                  className={cn(
                    "h-4 w-3 shrink-0",
                    childActive ? "text-gold" : "text-brand/50"
                  )}
                  aria-hidden="true"
                />
                {child.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function Header({ route, navigate }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileActivitiesOpen, setMobileActivitiesOpen] = useState(false);
  const parent = NAV_ITEMS.find((i) => i.children);
  /* «تماس با ما» فقط یک‌بار در منو نمایش داده می‌شود — دکمه CTA با همان جایگاه
     و عملکرد قبلی؛ از فهرست لینک‌های منو حذف شده تا تکراری نباشد. */
  const menuItems = NAV_ITEMS.filter((item) => item.route !== "contact");

  function go(r: RouteKey) {
    setMobileOpen(false);
    setMobileActivitiesOpen(false);
    navigate(r);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white/92 backdrop-blur-md supports-[backdrop-filter]:bg-white/80">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:h-[76px] lg:px-8">
        {/* Logo — start side (right in RTL) */}
        <button
          type="button"
          onClick={() => go("home")}
          className="flex items-center gap-3 rounded-xl outline-offset-4 transition-opacity hover:opacity-90"
          aria-label={INSTITUTE.fullName}
        >
          <LogoMark />
          <span className="flex flex-col items-start leading-tight">
            <span className="text-[15px] font-extrabold text-ink lg:text-[17px]">
              {INSTITUTE.shortName}
            </span>
            <span className="text-[10px] font-medium text-ink-soft lg:text-[11px]">
              مؤسسه فرهنگی و هنری
            </span>
          </span>
        </button>

        {/* Desktop nav */}
        <nav aria-label="ناوبری اصلی" className="hidden h-full items-stretch lg:flex">
          {menuItems.map((item) =>
            item.children ? (
              <ActivitiesMenu
                key="activities"
                route={route}
                navigate={navigate}
                active={isActivitiesRoute(route)}
              />
            ) : (
              <button
                key={item.route}
                type="button"
                onClick={() => go(item.route as RouteKey)}
                aria-current={route === item.route ? "page" : undefined}
                className={cn(
                  "relative flex h-full items-center px-3.5 text-[15px] transition-colors xl:px-4",
                  route === item.route
                    ? "font-bold text-brand"
                    : "font-medium text-ink-soft hover:text-brand"
                )}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute bottom-0 left-1/2 h-[3px] -translate-x-1/2 rounded-full bg-gold transition-all duration-300",
                    route === item.route ? "w-7 opacity-100" : "w-0 opacity-0"
                  )}
                />
              </button>
            )
          )}
        </nav>

        {/* CTA — end side (left in RTL) */}
        <div className="flex items-center gap-2">
          <Button
            type="button"
            onClick={() => go("contact")}
            className="hidden h-10 rounded-full bg-brand px-5 text-sm font-semibold text-white shadow-[0_10px_24px_-14px_rgba(50,112,126,0.7)] hover:bg-brand-deep sm:inline-flex"
          >
            تماس با ما
          </Button>

          {/* Mobile menu */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="h-10 w-10 rounded-full border-line lg:hidden"
                aria-label="گشودن منو"
              >
                <Menu className="h-5 w-5 text-ink" aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="right"
              aria-describedby={undefined}
              className="flex w-[300px] flex-col gap-0 overflow-y-auto p-0"
            >
              <SheetHeader className="border-b border-line p-5 pb-4 text-start">
                <SheetTitle asChild>
                  <div>
                    <Logo />
                  </div>
                </SheetTitle>
              </SheetHeader>
              <nav aria-label="ناوبری موبایل" className="flex flex-col py-3">
                {menuItems.map((item) =>
                  item.children ? (
                    <div key="activities-mobile">
                      {/* زیرمنوی فعالیت‌ها — آکاردئونی در جایگاه اصلی منو */}
                      <button
                        type="button"
                        aria-expanded={mobileActivitiesOpen}
                        onClick={() => setMobileActivitiesOpen((v) => !v)}
                        className={cn(
                          "flex w-full items-center justify-between px-6 py-3 text-start text-[15px] transition-colors",
                          isActivitiesRoute(route)
                            ? "border-s-2 border-gold bg-brand-soft/70 ps-5 font-bold text-brand"
                            : "border-s-2 border-transparent font-medium text-ink-soft hover:bg-mist hover:text-brand"
                        )}
                      >
                        {item.label}
                        <ChevronDown
                          aria-hidden="true"
                          className={cn(
                            "h-4 w-4 transition-transform duration-300",
                            mobileActivitiesOpen && "rotate-180"
                          )}
                        />
                      </button>
                      <div
                        className={cn(
                          "grid transition-all duration-300",
                          mobileActivitiesOpen
                            ? "visible grid-rows-[1fr] opacity-100"
                            : "invisible grid-rows-[0fr] opacity-0"
                        )}
                      >
                        <div className="overflow-hidden">
                          <div className="space-y-0.5 py-1 ps-10 pe-5">
                            {item.children.map((child) => {
                              const active = route === child.route;
                              return (
                                <button
                                  key={child.route}
                                  type="button"
                                  onClick={() => go(child.route)}
                                  aria-current={active ? "page" : undefined}
                                  className={cn(
                                    "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-start text-sm transition-colors",
                                    active
                                      ? "bg-brand-soft/70 font-bold text-brand"
                                      : "font-medium text-ink-soft hover:bg-mist hover:text-brand"
                                  )}
                                >
                                  <ArchGlyph
                                    className={cn(
                                      "h-4 w-3 shrink-0",
                                      active ? "text-gold" : "text-brand/50"
                                    )}
                                    aria-hidden="true"
                                  />
                                  {child.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <button
                      key={item.route}
                      type="button"
                      onClick={() => go(item.route as RouteKey)}
                      aria-current={route === item.route ? "page" : undefined}
                      className={cn(
                        "flex items-center justify-between px-6 py-3 text-start text-[15px] transition-colors",
                        route === item.route
                          ? "border-s-2 border-gold bg-brand-soft/70 ps-5 font-bold text-brand"
                          : "border-s-2 border-transparent font-medium text-ink-soft hover:bg-mist hover:text-brand"
                      )}
                    >
                      {item.label}
                    </button>
                  )
                )}
              </nav>
              <div className="mt-auto space-y-3 border-t border-line p-5">
                <Button
                  type="button"
                  onClick={() => go("contact")}
                  className="h-11 w-full rounded-full bg-brand text-sm font-semibold hover:bg-brand-deep"
                >
                  تماس با ما
                </Button>
                <p className="text-center text-xs font-medium text-ink-soft">
                  {INSTITUTE.slogan}
                </p>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

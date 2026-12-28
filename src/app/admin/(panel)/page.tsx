import Link from "next/link";
import {
  Brush,
  CalendarDays,
  Inbox,
  Mic,
  Settings2,
} from "lucide-react";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

function StatCard({
  label,
  value,
  hint,
  href,
  icon: Icon,
  accent = false,
}: {
  label: string;
  value: string;
  hint: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  accent?: boolean;
}) {
  return (
    <Link
      href={href}
      className="group block rounded-2xl border border-line bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-[#32707E]/40 hover:shadow-[0_16px_40px_-30px_rgba(50,112,126,0.6)]"
    >
      <div className="flex items-center justify-between">
        <span
          className={
            "flex h-10 w-10 items-center justify-center rounded-xl " +
            (accent ? "bg-[#32707E] text-white" : "bg-[#32707E]/10 text-[#32707E]")
          }
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="text-2xl font-black text-[#231F20]">{value}</span>
      </div>
      <p className="mt-3 text-sm font-bold text-[#231F20]">{label}</p>
      <p className="mt-1 text-xs leading-6 text-[#231F20]/55">{hint}</p>
    </Link>
  );
}

async function loadStats() {
  const [
    activityTotal,
    activityPublished,
    interviewTotal,
    interviewPublished,
    eventTotal,
    eventPublished,
    messageTotal,
    messageUnread,
    channelsFilled,
    recentMessages,
  ] = await Promise.all([
    db.activityContent.count(),
    db.activityContent.count({ where: { published: true } }),
    db.interview.count(),
    db.interview.count({ where: { published: true } }),
    db.eventPost.count(),
    db.eventPost.count({ where: { published: true } }),
    db.contactMessage.count(),
    db.contactMessage.count({ where: { read: false } }),
    db.contactChannel.count({ where: { value: { not: "" } } }),
    db.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
  ]);
  return {
    activityTotal,
    activityPublished,
    interviewTotal,
    interviewPublished,
    eventTotal,
    eventPublished,
    messageTotal,
    messageUnread,
    channelsFilled,
    recentMessages,
  };
}

export default async function AdminDashboardPage() {
  const s = await loadStats();
  const fa = (n: number) => n.toLocaleString("fa-IR");

  return (
    <div className="space-y-7">
      <header>
        <h1 className="text-xl font-black text-[#231F20]">داشبورد</h1>
        <p className="mt-1.5 text-[13px] leading-7 text-[#231F20]/60">
          محتوای ذخیره‌شده در پنل، بلافاصله پس از بازخوانی صفحه روی وب‌سایت عمومی
          نمایش داده می‌شود.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="فعالیت‌ها"
          value={`${fa(s.activityPublished)} / ${fa(s.activityTotal)}`}
          hint="بخش‌های منتشرشده از شش بخش سایت"
          href="/admin/activities"
          icon={Brush}
        />
        <StatCard
          label="مصاحبه‌ها"
          value={`${fa(s.interviewPublished)} / ${fa(s.interviewTotal)}`}
          hint="گفت‌وگوهای منتشرشده با هنرمندان گیلان"
          href="/admin/interviews"
          icon={Mic}
        />
        <StatCard
          label="رویدادها"
          value={`${fa(s.eventPublished)} / ${fa(s.eventTotal)}`}
          hint="رویدادها و اطلاعیه‌های منتشرشده"
          href="/admin/events"
          icon={CalendarDays}
        />
        <StatCard
          label="پیام‌های خوانده‌نشده"
          value={fa(s.messageUnread)}
          hint={`${fa(s.messageTotal)} پیام دریافت‌شده از فرم تماس`}
          href="/admin/messages"
          icon={Inbox}
          accent={s.messageUnread > 0}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="rounded-2xl border border-line bg-white p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#231F20]">آخرین پیام‌ها</h2>
            <Link
              href="/admin/messages"
              className="text-xs font-semibold text-[#32707E] hover:underline"
            >
              همهٔ پیام‌ها
            </Link>
          </div>
          {s.recentMessages.length === 0 ? (
            <p className="mt-4 rounded-xl border border-dashed border-line bg-[#F6F8F8] px-4 py-6 text-center text-[13px] text-[#231F20]/55">
              هنوز پیامی از فرم تماس دریافت نشده است.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-line">
              {s.recentMessages.map((m) => (
                <li key={m.id} className="flex items-start gap-3 py-3">
                  <span
                    className={
                      "mt-1.5 h-2 w-2 shrink-0 rounded-full " +
                      (m.read ? "bg-line" : "bg-[#32707E]")
                    }
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="text-[13px] font-bold text-[#231F20]">
                      {m.name}
                      {!m.read ? (
                        <span className="mr-2 rounded-full bg-[#32707E]/10 px-2 py-0.5 text-[10px] font-bold text-[#32707E]">
                          جدید
                        </span>
                      ) : null}
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-xs leading-6 text-[#231F20]/60">
                      {m.message}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-line bg-white p-5">
          <h2 className="text-sm font-bold text-[#231F20]">راه‌های تماس</h2>
          <p className="mt-2 text-xs leading-6 text-[#231F20]/60">
            {s.channelsFilled > 0
              ? `${s.channelsFilled.toLocaleString("fa-IR")} راه از ۵ راه در سایت نمایش داده می‌شود.`
              : "هنوز هیچ راه تماسی تکمیل نشده؛ در سایت «به‌زودی» نمایش داده می‌شود."}
          </p>
          <Link
            href="/admin/settings"
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#32707E]/10 px-3.5 py-2 text-xs font-bold text-[#32707E] transition-colors hover:bg-[#32707E]/20"
          >
            <Settings2 className="h-3.5 w-3.5" aria-hidden="true" />
            ویرایش راه‌های تماس
          </Link>
        </section>
      </div>
    </div>
  );
}

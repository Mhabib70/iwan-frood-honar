import Image from "next/image";
import { cn } from "@/lib/utils";
import { INSTITUTE } from "@/lib/content";

/**
 * نشان رسمی مؤسسه — نشان دایره‌ای قلم‌مویی از تصویر مرجع رسمی
 * (-5771775626342764454_121.jpg) با پس‌زمینه شفاف؛ بدون هیچ تغییری در
 * شکل، بافت قلم‌مو، رنگ سبزآبی و فرم دایره‌ای. نسبت مربع ۱:۱ حفظ می‌شود.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <Image
      src="/images/logo.png"
      alt=""
      width={462}
      height={462}
      aria-hidden="true"
      priority
      className={cn("h-12 w-12 shrink-0 select-none lg:h-14 lg:w-14", className)}
    />
  );
}

/** Full lockup: mark + editable Persian wordmark. */
export function Logo({
  className,
  markClassName,
}: {
  className?: string;
  markClassName?: string;
}) {
  return (
    <span className={cn("flex items-center gap-3", className)}>
      <LogoMark className={cn("", markClassName)} />
      <span className="flex flex-col items-start leading-tight">
        <span className="text-[17px] font-extrabold text-ink">
          {INSTITUTE.shortName}
        </span>
        <span className="text-[11px] font-medium text-ink-soft">
          {INSTITUTE.fullName.replace("ایوان فرود هنر", "").trim()}
        </span>
      </span>
    </span>
  );
}

import { cn } from "@/lib/utils";
import { INSTITUTE } from "@/lib/content";

/** Arch + sprout monogram of the institute. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className={cn("shrink-0", className)}>
      <rect width="48" height="48" rx="12" className="fill-brand" />
      <path
        d="M13.5 38V21.5C13.5 12.9 18 7 24 5.5C30 7 34.5 12.9 34.5 21.5V38"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path d="M24 36.5V27" stroke="#C6A341" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M24 31.5Q18.6 30.9 17.8 25.3Q23.2 25.9 24 31.5Z" fill="#C6A341" />
      <path d="M24 27.5Q29.4 26.9 30.2 21.3Q24.8 21.9 24 27.5Z" fill="#C6A341" />
    </svg>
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
      <LogoMark className={cn("h-11 w-11", markClassName)} />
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

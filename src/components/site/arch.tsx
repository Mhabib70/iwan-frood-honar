import { cn } from "@/lib/utils";

/** Persian pointed-arch (ivan) outline — decorative only. */
export function ArchOutline({
  className,
  strokeWidth = 1.5,
}: {
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      viewBox="0 0 100 130"
      fill="none"
      aria-hidden="true"
      className={className}
      preserveAspectRatio="none"
    >
      <path
        d="M2,128 L2,50 C2,24 10,8.5 26,4 C38.5,0.6 46,3.4 50,13 C54,3.4 61.5,0.6 74,4 C90,8.5 98,24 98,50 L98,128"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/** Small arch glyph used as a divider / bullet. */
export function ArchGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M4,30 L4,13 C4,6.5 7,2.8 12,1.6 C17,2.8 20,6.5 20,13 L20,30"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="12" cy="20" r="1.8" fill="currentColor" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  قاب ایوانی نوک‌تیز — جانشین کادرهای مستطیلی                         */
/* ------------------------------------------------------------------ */

/** مسیر قاب کامل: دیواره‌های عمودی + سر قوس نوک‌تیز + کف بسته */
const FRAME_PATH =
  "M3,397 L3,110 C3,46 52,14 150,8 C248,14 297,46 297,110 L297,397 Z";
/** خط هم‌آوا (خط دوم درون قاب، مطابق الگوی مرجع) */
const FRAME_ECHO_PATH =
  "M12,397 L12,114 C12,58 116,26 150,18 C184,26 288,58 288,114 L288,397";

/**
 * قاب ایوانی کامل (سردابه‌ای): برای کارت‌هایی با نسبت مشخص.
 * با preserveAspectRatio="none" کش می‌آید؛ ضخامت خط ثابت می‌ماند.
 */
export function ArchFrame({
  className,
  strokeWidth = 1.5,
  echo = true,
  dashed = false,
}: {
  className?: string;
  strokeWidth?: number;
  echo?: boolean;
  dashed?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 300 400"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 h-full w-full", className)}
    >
      <path
        d={FRAME_PATH}
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        vectorEffect="non-scaling-stroke"
        strokeLinejoin="round"
        strokeDasharray={dashed ? "5 6" : undefined}
      />
      {echo ? (
        <path
          d={FRAME_ECHO_PATH}
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.45"
          strokeWidth={strokeWidth - 0.4}
          vectorEffect="non-scaling-stroke"
          strokeLinejoin="round"
          strokeDasharray={dashed ? "5 6" : undefined}
        />
      ) : null}
    </svg>
  );
}

/**
 * کارت ایوانی: بدنه در قاب سردابه‌ای نوک‌تیز.
 * محتوا زیر شانه‌ی قوس شروع می‌شود تا خوانایی حفظ شود؛
 * بخش بالایی (سر قوس) برای نشان/شماره رزرو شده است.
 */
export function ArchCard({
  children,
  className,
  innerClassName,
  glyph,
  dashed = false,
}: {
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
  glyph?: React.ReactNode;
  dashed?: boolean;
}) {
  return (
    <div className={cn("relative aspect-[3/4] w-full", className)}>
      <ArchFrame className="text-brand/30" dashed={dashed} />
      {glyph ? (
        <div className="absolute inset-x-0 top-[7%] flex justify-center">
          {glyph}
        </div>
      ) : null}
      <div
        className={cn(
          "absolute inset-0 flex flex-col px-6 pb-6 pt-[36%] sm:px-7",
          innerClassName
        )}
      >
        {children}
      </div>
    </div>
  );
}

/**
 * پنل ایوانی برای متن‌های بلندتر: سرِ قوس نوک‌تیز در بالا (کلاهک) و
 * بدنه‌ی مستطیلی هم‌عرض در ادامه — فضای مفید محتوا حفظ می‌شود.
 */
export function ArchPanel({
  children,
  className,
  bodyClassName,
  dashed = false,
}: {
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
  dashed?: boolean;
}) {
  return (
    <div className={cn("flex w-full flex-col", className)}>
      <svg
        viewBox="0 0 300 72"
        aria-hidden="true"
        className="block w-full"
        preserveAspectRatio="none"
      >
        <path
          d="M0.75,72 L0.75,38 C0.75,16.5 122,5 150,2 C178,5 299.25,16.5 299.25,38 L299.25,72"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
          strokeLinejoin="round"
          strokeDasharray={dashed ? "5 6" : undefined}
        />
        <path
          d="M8.5,72 L8.5,40 C8.5,21.5 124,10.5 150,8 C176,10.5 291.5,21.5 291.5,40 L291.5,72"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.45"
          strokeWidth="1.1"
          vectorEffect="non-scaling-stroke"
          strokeLinejoin="round"
          strokeDasharray={dashed ? "5 6" : undefined}
        />
      </svg>
      <div
        className={cn(
          "flex-1 rounded-b-sm border-x-[1.5px] border-b-[1.5px]",
          dashed ? "border-dashed" : "",
          bodyClassName
        )}
      >
        {children}
      </div>
    </div>
  );
}

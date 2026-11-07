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
        d="M2,128 L2,50 C2,24 10,8.5 26,4 C38.5,0.6 46,4.6 50,13 C54,4.6 61.5,0.6 74,4 C90,8.5 98,24 98,50 L98,128"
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

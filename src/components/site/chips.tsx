import { Clock3 } from "lucide-react";
import { cn } from "@/lib/utils";

/** Dashed elegant placeholder chip for information not yet available. */
export function SoonChip({
  label = "به‌زودی",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-dashed border-ink/25 bg-white px-3 py-1 text-xs font-medium text-ink-soft",
        className
      )}
    >
      <Clock3 className="h-3.5 w-3.5 text-gold-deep" aria-hidden="true" />
      {label}
    </span>
  );
}

/** Solid soft chip for categories / levels / types. */
export function SoftChip({
  children,
  tone = "brand",
  className,
}: {
  children: React.ReactNode;
  tone?: "brand" | "gold" | "mist";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium",
        tone === "brand" && "bg-brand-soft text-brand-deep",
        tone === "gold" && "bg-gold-soft text-gold-deep",
        tone === "mist" && "bg-mist text-ink-soft",
        className
      )}
    >
      {children}
    </span>
  );
}

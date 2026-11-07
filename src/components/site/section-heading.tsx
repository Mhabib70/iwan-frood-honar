import { cn } from "@/lib/utils";
import { Reveal } from "./reveal";
import { ArchGlyph } from "./arch";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "start" | "center";
  action?: React.ReactNode;
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "start",
  action,
  className,
}: SectionHeadingProps) {
  const centered = align === "center";
  return (
    <Reveal
      className={cn(
        "flex flex-col gap-5 md:flex-row md:items-end md:justify-between",
        centered && "items-center text-center md:flex-col md:items-center",
        className
      )}
    >
      <div className={cn("max-w-2xl", centered && "mx-auto")}>
        <p
          className={cn(
            "flex items-center gap-2.5 text-sm font-semibold text-brand",
            centered && "justify-center"
          )}
        >
          <ArchGlyph className="h-4 w-3 text-gold" />
          {eyebrow}
        </p>
        <h2 className="mt-3 text-[26px] font-bold leading-snug text-ink md:text-4xl md:leading-snug">
          {title}
        </h2>
        {description ? (
          <p className="mt-4 text-[15px] leading-8 text-ink-soft">{description}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </Reveal>
  );
}

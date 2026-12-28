"use client";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

/** فیلد برچسب‌دار مشترک فرم‌های پنل */
export function Field({
  label,
  hint,
  children,
  className,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-2", className)}>
      <Label className="text-[13px] font-semibold text-[#231F20]">{label}</Label>
      {children}
      {hint ? <p className="text-[11px] leading-5 text-[#231F20]/50">{hint}</p> : null}
    </div>
  );
}

export function TextInput(props: React.ComponentProps<typeof Input>) {
  return <Input className="h-10" {...props} />;
}

export function AreaInput(props: React.ComponentProps<typeof Textarea>) {
  return <Textarea className="min-h-24 leading-7" {...props} />;
}

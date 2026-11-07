"use client";

import { useState } from "react";
import { CheckCircle2, SendHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { COURSES, INSTITUTE } from "@/lib/content";
import { cn } from "@/lib/utils";

const dashedField =
  "rounded-xl border-dashed border-input bg-white focus-visible:border-solid focus-visible:border-brand focus-visible:ring-brand/20";

interface InquiryFormProps {
  defaultCourse?: string;
  className?: string;
}

/** Course-inquiry form — demo phase: submits locally, no data is stored. */
export function InquiryForm({ defaultCourse, className }: InquiryFormProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [course, setCourse] = useState<string>(defaultCourse ?? "مشاوره عمومی");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      setError("لطفاً نام و شماره تماس خود را وارد کنید.");
      return;
    }
    setError(null);
    setDone(true);
  }

  function reset() {
    setName("");
    setPhone("");
    setMessage("");
    setCourse("مشاوره عمومی");
    setDone(false);
  }

  if (done) {
    return (
      <div className={cn("flex flex-col items-center py-6 text-center", className)}>
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gold-soft">
          <CheckCircle2 className="h-7 w-7 text-gold-deep" aria-hidden="true" />
        </span>
        <h3 className="mt-4 text-lg font-bold text-ink">درخواست شما ثبت شد</h3>
        <p className="mt-2 max-w-xs text-sm leading-7 text-ink-soft">
          از همراهی شما سپاسگزاریم. در نسخه نهایی وب‌سایت، درخواستتان مستقیماً
          برای {INSTITUTE.shortName} ارسال و پیگیری خواهد شد.
        </p>
        <Button
          type="button"
          variant="outline"
          onClick={reset}
          className="mt-5 h-10 rounded-full border-line px-6 text-sm hover:border-brand/40 hover:text-brand"
        >
          ثبت درخواست دیگر
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={cn("mt-5 space-y-4", className)} noValidate>
      <div className="space-y-1.5">
        <Label htmlFor="inquiry-name" className="text-sm font-medium text-ink">
          نام و نام خانوادگی <span className="text-gold-deep">*</span>
        </Label>
        <Input
          id="inquiry-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="نام خود را وارد کنید"
          className={cn("h-11", dashedField)}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="inquiry-phone" className="text-sm font-medium text-ink">
          شماره تماس <span className="text-gold-deep">*</span>
        </Label>
        <Input
          id="inquiry-phone"
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="مثلاً ۰۹۱۲ ۰۰۰ ۰۰۰۰"
          className={cn("h-11", dashedField)}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="inquiry-course" className="text-sm font-medium text-ink">
          دوره یا خدمت موردنظر
        </Label>
        <Select value={course} onValueChange={setCourse}>
          <SelectTrigger
            id="inquiry-course"
            className={cn("h-11 w-full", dashedField)}
          >
            <SelectValue placeholder="انتخاب کنید" />
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            <SelectItem value="مشاوره عمومی">مشاوره عمومی</SelectItem>
            {COURSES.map((c) => (
              <SelectItem key={c.slug} value={c.title}>
                {c.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="inquiry-message" className="text-sm font-medium text-ink">
          پیام (اختیاری)
        </Label>
        <Textarea
          id="inquiry-message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="اگر پرسش یا توضیحی دارید، اینجا بنویسید"
          className={cn("min-h-24", dashedField)}
        />
      </div>

      {error ? (
        <p role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      ) : null}

      <Button
        type="submit"
        className="h-11 w-full rounded-full bg-brand text-sm font-semibold text-white shadow-[0_10px_24px_-12px_rgba(50,112,126,0.55)] hover:bg-brand-deep sm:w-auto"
      >
        <SendHorizontal className="h-4 w-4" aria-hidden="true" />
        ارسال درخواست
      </Button>

      <p className="text-[11px] leading-6 text-ink-soft">
        * این فرم در نسخه نخست وب‌سایت نمایشی است و اطلاعات ارسالی ذخیره
        نمی‌شود.
      </p>
    </form>
  );
}

import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * نشان دایره‌ای قلم‌مویی — برش دقیق تصویر مرجع رسمی
 * (-5771775626342764454_121.jpg) با پس‌زمینهٔ شفاف؛ بدون هیچ بازطراحی یا
 * تغییر در رنگ سبزآبی، بافت قلم‌مو و فرم اصلی نشان. نسبت مربع ۱:۱ حفظ می‌شود.
 */
export function EnsoMark({ className }: { className?: string }) {
  return (
    <Image
      src="/images/enso.png"
      alt=""
      width={512}
      height={512}
      aria-hidden="true"
      className={cn("shrink-0 select-none", className)}
    />
  );
}

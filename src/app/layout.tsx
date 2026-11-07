import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "مؤسسه فرهنگی و هنری ایوان فرود هنر | ایوانی برای رویش هنر",
  description:
    "بستری برای دیدن، اندیشیدن و گفتگو برای هنر؛ معرفی فعالیت‌های نگارخانه، آتلیه، نشست‌ها، کارگاه‌ها، نمایشگاه‌ها و مقالات مؤسسه فرهنگی و هنری ایوان فرود هنر.",
  keywords: [
    "مؤسسه فرهنگی و هنری",
    "ایوان فرود هنر",
    "نگارخانه",
    "نمایشگاه",
    "هنرهای سنتی",
    "مصاحبه با هنرمندان گیلان",
  ],
  icons: {
    icon: "/icon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#32707E",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <body className="bg-background text-foreground antialiased">
        {children}
      </body>
    </html>
  );
}

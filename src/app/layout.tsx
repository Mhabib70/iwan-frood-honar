import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "مؤسسه فرهنگی و هنری ایوان فرود هنر | ایوانی برای رویش هنر",
  description:
    "فضایی برای آموزش، آفرینش و گسترش فعالیت‌های فرهنگی و هنری؛ با نگاهی به ریشه‌های فرهنگی و افقی رو به آینده.",
  keywords: [
    "مؤسسه فرهنگی و هنری",
    "ایوان فرود هنر",
    "آموزش هنر",
    "هنرهای سنتی",
    "فرهنگ و هنر",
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

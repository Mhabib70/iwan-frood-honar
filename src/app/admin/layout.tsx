import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "پنل مدیریت | ایوان فرود هنر",
  robots: { index: false, follow: false },
};

/** پوستهٔ مینیمال مسیرهای مدیریتی — هر صفحه پوستهٔ خودش را می‌سازد */
export default function AdminRootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <div className="min-h-screen bg-[#F6F8F8]">{children}</div>;
}

import { redirect } from "next/navigation";
import { isAdminAuthed } from "@/lib/admin-auth";
import { AdminShell } from "@/components/admin/shell";

/** محافظ نشست: هر مسیر مدیریتی به‌جز ورود، نیاز به کوکی معتبر دارد */
export default async function PanelLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  if (!(await isAdminAuthed())) {
    redirect("/admin/login");
  }
  return <AdminShell>{children}</AdminShell>;
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LogoMark } from "@/components/site/logo";

/** ورود پنل مدیریت — رمز از متغیر محیطی ADMIN_PASSWORD */
export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        setError(body.error || "ورود ناموفق بود.");
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch {
      setError("خطای شبکه؛ دوباره تلاش کنید.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm">
        <div className="rounded-2xl border border-line bg-white p-8 shadow-[0_24px_60px_-40px_rgba(35,31,32,0.4)]">
          <div className="flex flex-col items-center text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#32707E]/10 text-[#32707E]">
              <LogoMark className="h-9 w-9" />
            </span>
            <h1 className="mt-4 text-lg font-bold text-[#231F20]">پنل مدیریت</h1>
            <p className="mt-1 text-[13px] leading-6 text-[#231F20]/60">
              مؤسسه فرهنگی و هنری ایوان فرود هنر
            </p>
          </div>

          <form onSubmit={submit} className="mt-7 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="password" className="flex items-center gap-1.5 text-[13px]">
                <Lock className="h-3.5 w-3.5 text-[#32707E]" aria-hidden="true" />
                رمز عبور مدیر
              </Label>
              <Input
                id="password"
                type="password"
                dir="ltr"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                required
                className="h-11"
              />
            </div>

            {error ? (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[13px] leading-6 text-red-700">
                {error}
              </p>
            ) : null}

            <Button
              type="submit"
              disabled={loading || password.length === 0}
              className="h-11 w-full bg-[#32707E] text-white hover:bg-[#32707E]/90"
            >
              {loading ? "در حال ورود…" : "ورود به پنل"}
            </Button>
          </form>
        </div>

        <p className="mt-5 flex items-center justify-center gap-1.5 text-center text-xs text-[#231F20]/45">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          این بخش فقط برای مدیران مؤسسه است.
        </p>
      </div>
    </div>
  );
}

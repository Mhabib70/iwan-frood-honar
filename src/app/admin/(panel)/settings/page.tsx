"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, Mail, MapPin, Phone, Save, Settings2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/admin-api";
import { Field, TextInput } from "@/components/admin/fields";

interface ChannelRow {
  key: string;
  label: string;
  value: string;
}

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  phone: Phone,
  email: Mail,
  address: MapPin,
  hours: Settings2,
  socials: Settings2,
};

export default function AdminSettingsPage() {
  const [rows, setRows] = useState<ChannelRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch<{ channels: ChannelRow[] }>("/api/admin/channels");
      setRows(data.channels);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "خطا در دریافت تنظیمات.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const save = async () => {
    setSaving(true);
    try {
      const values = Object.fromEntries(rows.map((r) => [r.key, r.value]));
      await apiFetch("/api/admin/channels", {
        method: "PUT",
        body: JSON.stringify({ values }),
      });
      toast.success("راه‌های تماس ذخیره شد و روی سایت اعمال می‌شود.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "ذخیره‌سازی ناموفق بود.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-black text-[#231F20]">تنظیمات تماس</h1>
        <p className="mt-1.5 text-[13px] leading-7 text-[#231F20]/60">
          راه‌های ارتباطی صفحهٔ «تماس با ما». مقدار هر فیلد روی سایت نمایش داده می‌شود؛
          فیلد خالی به‌شکل «به‌زودی» نشان داده می‌شود.
        </p>
      </header>

      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-dashed border-line bg-white py-16 text-[#231F20]/50">
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {rows.map((row) => {
              const Icon = ICONS[row.key] ?? Phone;
              const ltr = row.key === "phone" || row.key === "email";
              return (
                <div
                  key={row.key}
                  className="rounded-2xl border border-line bg-white p-5"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#32707E]/10 text-[#32707E]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <h2 className="text-sm font-bold text-[#231F20]">{row.label}</h2>
                  </div>
                  <div className="mt-3">
                    <Field
                      label="مقدار نمایش‌داده‌شده در سایت"
                      hint="خالی بگذارید تا «به‌زودی» نمایش داده شود."
                    >
                      <TextInput
                        dir={ltr ? "ltr" : undefined}
                        className={ltr ? "text-left" : undefined}
                        value={row.value}
                        onChange={(e) =>
                          setRows((prev) =>
                            prev.map((r) =>
                              r.key === row.key ? { ...r, value: e.target.value } : r
                            )
                          )
                        }
                        placeholder={
                          row.key === "phone"
                            ? "+98 …"
                            : row.key === "email"
                              ? "info@…"
                              : row.key === "address"
                                ? "رشت، استان گیلان…"
                                : row.key === "hours"
                                  ? "شنبه تا چهارشنبه، ۹ تا ۱۷"
                                  : "@iwanfroodhonar"
                        }
                      />
                    </Field>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-end gap-2">
            <Button
              onClick={save}
              disabled={saving}
              className="bg-[#32707E] text-white hover:bg-[#32707E]/90"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              {saving ? "در حال ذخیره…" : "ذخیرهٔ تغییرات"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

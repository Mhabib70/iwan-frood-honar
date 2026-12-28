"use client";

import { useCallback, useEffect, useState } from "react";
import { Brush, Loader2, Pencil } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { apiFetch } from "@/lib/admin-api";
import { AreaInput, Field, TextInput } from "@/components/admin/fields";

interface ActivityRow {
  slug: string;
  title: string;
  tagline: string;
  lead: string;
  paragraphs: string[];
  placeholder: string;
  published: boolean;
}

const SLUG_TITLES: Record<string, string> = {
  gallery: "نگارخانه",
  atelier: "آتلیه",
  sessions: "نشست‌ها",
  workshops: "کارگاه‌ها",
  exhibitions: "نمایشگاه‌ها",
  articles: "مقالات",
};

export default function AdminActivitiesPage() {
  const [rows, setRows] = useState<ActivityRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<ActivityRow | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch<{ activities: ActivityRow[] }>("/api/admin/activities");
      setRows(data.activities);
    } catch (e) {
      setError(e instanceof Error ? e.message : "خطا");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const save = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      await apiFetch(`/api/admin/activities/${editing.slug}`, {
        method: "PUT",
        body: JSON.stringify({
          title: editing.title,
          tagline: editing.tagline,
          lead: editing.lead,
          paragraphs: editing.paragraphs,
          placeholder: editing.placeholder,
          published: editing.published,
        }),
      });
      toast.success("ذخیره شد و روی سایت اعمال می‌شود.");
      setEditing(null);
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "ذخیره‌سازی ناموفق بود.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-black text-[#231F20]">فعالیت‌ها</h1>
        <p className="mt-1.5 text-[13px] leading-7 text-[#231F20]/60">
          متن شش بخش فعالیت‌ها (نگارخانه، آتلیه، نشست‌ها، کارگاه‌ها، نمایشگاه‌ها و
          مقالات). مسیر و ترتیب بخش‌ها ساختاری ثابت‌اند؛ فقط متن‌ها و وضعیت انتشار
          قابل ویرایش‌اند.
        </p>
      </header>

      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-dashed border-line bg-white py-16 text-[#231F20]/50">
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
        </div>
      ) : error ? (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700">
          {error}
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {rows.map((row) => (
            <article
              key={row.slug}
              className="rounded-2xl border border-line bg-white p-5 transition-colors hover:border-[#32707E]/40"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-[15px] font-bold text-[#231F20]">{row.title}</h2>
                    <Badge
                      variant="secondary"
                      className={
                        row.published
                          ? "bg-[#32707E]/10 text-[#32707E]"
                          : "bg-[#231F20]/8 text-[#231F20]/60"
                      }
                    >
                      {row.published ? "منتشرشده" : "پیش‌نویس"}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-[#231F20]/55">
                    {SLUG_TITLES[row.slug] ?? row.slug} · {row.slug}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setEditing({ ...row })}
                  className="h-8 border-line text-xs"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  ویرایش
                </Button>
              </div>
              <p className="mt-3 line-clamp-2 text-[13px] leading-7 text-[#231F20]/65">
                {row.lead}
              </p>
              <p className="mt-2 text-[11px] text-[#231F20]/45">
                {row.paragraphs.length.toLocaleString("fa-IR")} بند متن
              </p>
            </article>
          ))}
        </div>
      )}

      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-h-[85vh] max-w-lg overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-right">
              <Brush className="h-4 w-4 text-[#32707E]" aria-hidden="true" />
              ویرایش «{editing?.title}»
            </DialogTitle>
            <DialogDescription className="text-right text-xs leading-6">
              پس از ذخیره، محتوای جدید در صفحهٔ مربوط وب‌سایت نمایش داده می‌شود.
            </DialogDescription>
          </DialogHeader>

          {editing ? (
            <div className="space-y-4">
              <Field label="عنوان">
                <TextInput
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                />
              </Field>
              <Field label="شعار کوتاه">
                <TextInput
                  value={editing.tagline}
                  onChange={(e) => setEditing({ ...editing, tagline: e.target.value })}
                />
              </Field>
              <Field label="معرفی (سرآغاز)">
                <AreaInput
                  value={editing.lead}
                  onChange={(e) => setEditing({ ...editing, lead: e.target.value })}
                />
              </Field>
              <Field
                label="بندهای متن"
                hint="هر خط یک بند؛ خط خالی نادیده گرفته می‌شود."
              >
                <AreaInput
                  rows={6}
                  value={editing.paragraphs.join("\n")}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      paragraphs: e.target.value.split("\n"),
                    })
                  }
                />
              </Field>
              <Field label="اعلان جای‌نگهدار (پیام به‌زودی)">
                <TextInput
                  value={editing.placeholder}
                  onChange={(e) => setEditing({ ...editing, placeholder: e.target.value })}
                />
              </Field>
              <div className="flex items-center justify-between rounded-xl border border-line bg-[#F6F8F8] px-4 py-3">
                <div>
                  <p className="text-[13px] font-semibold text-[#231F20]">
                    نمایش در وب‌سایت
                  </p>
                  <p className="text-[11px] text-[#231F20]/55">
                    خاموش = این بخش به‌شکل پیش‌نویس در سایت مخفی می‌شود.
                  </p>
                </div>
                <Switch
                  checked={editing.published}
                  onCheckedChange={(v) => setEditing({ ...editing, published: v })}
                />
              </div>
            </div>
          ) : null}

          <DialogFooter className="gap-2 sm:justify-start">
            <Button
              onClick={save}
              disabled={saving || !editing?.title.trim()}
              className="bg-[#32707E] text-white hover:bg-[#32707E]/90"
            >
              {saving ? "در حال ذخیره…" : "ذخیره"}
            </Button>
            <Button variant="outline" onClick={() => setEditing(null)} className="border-line">
              انصراف
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

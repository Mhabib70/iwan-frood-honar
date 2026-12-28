"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, Mic, Pencil, Plus, Trash2 } from "lucide-react";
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { apiFetch } from "@/lib/admin-api";
import { AreaInput, Field, TextInput } from "@/components/admin/fields";

interface InterviewRow {
  id: string;
  title: string;
  artist: string;
  summary: string;
  published: boolean;
  order: number;
}

const EMPTY: Omit<InterviewRow, "id"> = {
  title: "",
  artist: "",
  summary: "",
  published: false,
  order: 0,
};

export default function AdminInterviewsPage() {
  const [rows, setRows] = useState<InterviewRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<Omit<InterviewRow, "id"> & { id?: string } | null>(null);
  const [deleting, setDeleting] = useState<InterviewRow | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch<{ interviews: InterviewRow[] }>("/api/admin/interviews");
      setRows(data.interviews);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "خطا در دریافت فهرست.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const save = async () => {
    if (!form) return;
    setSaving(true);
    try {
      if (form.id) {
        await apiFetch(`/api/admin/interviews/${form.id}`, {
          method: "PUT",
          body: JSON.stringify(form),
        });
        toast.success("گفت‌وگو ویرایش شد.");
      } else {
        await apiFetch("/api/admin/interviews", {
          method: "POST",
          body: JSON.stringify(form),
        });
        toast.success("گفت‌وگو افزوده شد.");
      }
      setForm(null);
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "ذخیره‌سازی ناموفق بود.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (row: InterviewRow) => {
    try {
      await apiFetch(`/api/admin/interviews/${row.id}`, { method: "DELETE" });
      toast.success("گفت‌وگو حذف شد.");
      setDeleting(null);
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "حذف ناموفق بود.");
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-black text-[#231F20]">مصاحبه‌ها</h1>
          <p className="mt-1.5 text-[13px] leading-7 text-[#231F20]/60">
            گفت‌وگوهای «مصاحبه با هنرمندان گیلان». گفت‌وگوهای منتشرشده در بخش هنرمندان
            سایت و صفحهٔ اصلی نمایش داده می‌شوند؛ تا پیش از نخستین انتشار، جای‌نگهدارهای
            «به‌زودی» مانند حال‌وحال فعلی دیده می‌شود.
          </p>
        </div>
        <Button
          onClick={() => setForm({ ...EMPTY })}
          className="bg-[#32707E] text-white hover:bg-[#32707E]/90"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          گفت‌وگوی تازه
        </Button>
      </header>

      <div className="overflow-hidden rounded-2xl border border-line bg-white">
        {loading ? (
          <div className="flex items-center justify-center py-16 text-[#231F20]/50">
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
          </div>
        ) : rows.length === 0 ? (
          <p className="px-4 py-14 text-center text-[13px] text-[#231F20]/55">
            هنوز گفت‌وگویی ثبت نشده است؛ با دکمهٔ «گفت‌وگوی تازه» اولین مورد را بسازید.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="text-right">عنوان</TableHead>
                <TableHead className="text-right">هنرمند</TableHead>
                <TableHead className="text-right">وضعیت</TableHead>
                <TableHead className="text-right">ترتیب</TableHead>
                <TableHead className="text-right">عملیات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="max-w-56">
                    <p className="truncate text-[13px] font-bold text-[#231F20]">
                      {row.title}
                    </p>
                    {row.summary ? (
                      <p className="mt-0.5 line-clamp-1 text-[11px] text-[#231F20]/50">
                        {row.summary}
                      </p>
                    ) : null}
                  </TableCell>
                  <TableCell className="text-[13px] text-[#231F20]/70">
                    {row.artist || "—"}
                  </TableCell>
                  <TableCell>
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
                  </TableCell>
                  <TableCell className="text-[13px] text-[#231F20]/70">
                    {row.order.toLocaleString("fa-IR")}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5">
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 border-line"
                        onClick={() => setForm({ ...row })}
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        ویرایش
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 border-red-200 text-red-600 hover:bg-red-50"
                        onClick={() => setDeleting(row)}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        حذف
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      {/* گفت‌وگوی ویرایش/ایجاد */}
      <Dialog open={form !== null} onOpenChange={(open) => !open && setForm(null)}>
        <DialogContent className="max-h-[85vh] max-w-lg overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-right">
              <Mic className="h-4 w-4 text-[#32707E]" aria-hidden="true" />
              {form?.id ? "ویرایش گفت‌وگو" : "گفت‌وگوی تازه"}
            </DialogTitle>
            <DialogDescription className="text-right text-xs leading-6">
              گفت‌وگوهای منتشرشده به‌ترتیب «ترتیب» در بخش هنرمندان نمایش داده می‌شوند.
            </DialogDescription>
          </DialogHeader>
          {form ? (
            <div className="space-y-4">
              <Field label="عنوان گفت‌وگو">
                <TextInput
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="مثلاً: گفت‌وگو با نقاش گیلانی، بهرام…"

                />
              </Field>
              <Field label="نام هنرمند" hint="اختیاری؛ در زیرنویس کارت نمایش داده می‌شود.">
                <TextInput
                  value={form.artist}
                  onChange={(e) => setForm({ ...form, artist: e.target.value })}
                />
              </Field>
              <Field label="خلاصه" hint="اختیاری؛ یک یا دو جمله دربارهٔ محتوای گفت‌وگو.">
                <AreaInput
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                />
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="ترتیب نمایش" hint="عدد کوچک‌تر = بالاتر">
                  <TextInput
                    dir="ltr"
                    type="number"
                    value={String(form.order)}
                    onChange={(e) =>
                      setForm({ ...form, order: Number(e.target.value) || 0 })
                    }
                  />
                </Field>
                <div className="flex items-center justify-between rounded-xl border border-line bg-[#F6F8F8] px-4 py-3">
                  <span className="text-[13px] font-semibold text-[#231F20]">
                    منتشرشده
                  </span>
                  <Switch
                    checked={form.published}
                    onCheckedChange={(v) => setForm({ ...form, published: v })}
                  />
                </div>
              </div>
            </div>
          ) : null}
          <DialogFooter className="gap-2 sm:justify-start">
            <Button
              onClick={save}
              disabled={saving || !form?.title.trim()}
              className="bg-[#32707E] text-white hover:bg-[#32707E]/90"
            >
              {saving ? "در حال ذخیره…" : "ذخیره"}
            </Button>
            <Button variant="outline" onClick={() => setForm(null)} className="border-line">
              انصراف
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* تأیید حذف */}
      <AlertDialog open={deleting !== null} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-right">حذف گفت‌وگو</AlertDialogTitle>
            <AlertDialogDescription className="text-right text-[13px] leading-7">
              «{deleting?.title}» برای همیشه حذف می‌شود. این عملیات بازگشت‌پذیر نیست.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-row-reverse gap-2 sm:justify-start">
            <AlertDialogAction
              onClick={() => deleting && remove(deleting)}
              className="bg-red-600 text-white hover:bg-red-600/90"
            >
              حذف
            </AlertDialogAction>
            <AlertDialogCancel className="border-line">انصراف</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

"use client";

import { useCallback, useEffect, useState } from "react";
import { CalendarDays, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { apiFetch } from "@/lib/admin-api";
import { EVENT_TYPES } from "@/lib/admin-data";
import { AreaInput, Field, TextInput } from "@/components/admin/fields";

interface EventRow {
  id: string;
  type: string;
  title: string;
  excerpt: string;
  published: boolean;
  order: number;
}

const EMPTY: Omit<EventRow, "id"> = {
  type: "اطلاعیه",
  title: "",
  excerpt: "",
  published: true,
  order: 0,
};

export default function AdminEventsPage() {
  const [rows, setRows] = useState<EventRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<Omit<EventRow, "id"> & { id?: string } | null>(null);
  const [deleting, setDeleting] = useState<EventRow | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch<{ events: EventRow[] }>("/api/admin/events");
      setRows(data.events);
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
        await apiFetch(`/api/admin/events/${form.id}`, {
          method: "PUT",
          body: JSON.stringify(form),
        });
        toast.success("رویداد ویرایش شد.");
      } else {
        await apiFetch("/api/admin/events", { method: "POST", body: JSON.stringify(form) });
        toast.success("رویداد افزوده شد.");
      }
      setForm(null);
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "ذخیره‌سازی ناموفق بود.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (row: EventRow) => {
    try {
      await apiFetch(`/api/admin/events/${row.id}`, { method: "DELETE" });
      toast.success("رویداد حذف شد.");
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
          <h1 className="text-xl font-black text-[#231F20]">رویدادها</h1>
          <p className="mt-1.5 text-[13px] leading-7 text-[#231F20]/60">
            رویدادها و اطلاعیه‌های بخش «آخرین رویدادها». سه مورد منتشرشدهٔ نخست در صفحهٔ
            اصلی سایت هم دیده می‌شوند.
          </p>
        </div>
        <Button
          onClick={() => setForm({ ...EMPTY })}
          className="bg-[#32707E] text-white hover:bg-[#32707E]/90"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          رویداد تازه
        </Button>
      </header>

      <div className="overflow-hidden rounded-2xl border border-line bg-white">
        {loading ? (
          <div className="flex items-center justify-center py-16 text-[#231F20]/50">
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
          </div>
        ) : rows.length === 0 ? (
          <p className="px-4 py-14 text-center text-[13px] text-[#231F20]/55">
            رویدادی ثبت نشده است؛ نخستین رویداد را اضافه کنید.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="text-right">نوع</TableHead>
                <TableHead className="text-right">عنوان</TableHead>
                <TableHead className="text-right">وضعیت</TableHead>
                <TableHead className="text-right">ترتیب</TableHead>
                <TableHead className="text-right">عملیات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>
                    <Badge variant="secondary" className="bg-[#32707E]/10 text-[#32707E]">
                      {row.type}
                    </Badge>
                  </TableCell>
                  <TableCell className="max-w-72">
                    <p className="truncate text-[13px] font-bold text-[#231F20]">
                      {row.title}
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-[11px] text-[#231F20]/50">
                      {row.excerpt}
                    </p>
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

      <Dialog open={form !== null} onOpenChange={(open) => !open && setForm(null)}>
        <DialogContent className="max-h-[85vh] max-w-lg overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-right">
              <CalendarDays className="h-4 w-4 text-[#32707E]" aria-hidden="true" />
              {form?.id ? "ویرایش رویداد" : "رویداد تازه"}
            </DialogTitle>
            <DialogDescription className="text-right text-xs leading-6">
              نوع رویداد، نشان رنگی کارت را در سایت تعیین می‌کند.
            </DialogDescription>
          </DialogHeader>
          {form ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Field label="نوع">
                  <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                    <SelectTrigger className="h-10 w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {EVENT_TYPES.map((t) => (
                        <SelectItem key={t} value={t}>
                          {t}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="ترتیب نمایش" hint="عدد کوچک‌تر = بالاتر">
                  <TextInput
                    dir="ltr"
                    type="number"
                    value={String(form.order)}
                    onChange={(e) => setForm({ ...form, order: Number(e.target.value) || 0 })}
                  />
                </Field>
              </div>
              <Field label="عنوان">
                <TextInput
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </Field>
              <Field label="چکیده">
                <AreaInput
                  value={form.excerpt}
                  onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                />
              </Field>
              <div className="flex items-center justify-between rounded-xl border border-line bg-[#F6F8F8] px-4 py-3">
                <div>
                  <p className="text-[13px] font-semibold text-[#231F20]">نمایش در سایت</p>
                  <p className="text-[11px] text-[#231F20]/55">
                    خاموش = پیش‌نویس؛ فقط در پنل دیده می‌شود.
                  </p>
                </div>
                <Switch
                  checked={form.published}
                  onCheckedChange={(v) => setForm({ ...form, published: v })}
                />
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

      <AlertDialog open={deleting !== null} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-right">حذف رویداد</AlertDialogTitle>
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

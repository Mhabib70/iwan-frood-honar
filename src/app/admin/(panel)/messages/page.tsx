"use client";

import { useCallback, useEffect, useState } from "react";
import { Inbox, Loader2, RefreshCw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
import { apiFetch, faDateTime } from "@/lib/admin-api";

interface MessageRow {
  id: string;
  name: string;
  contact: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export default function AdminMessagesPage() {
  const [rows, setRows] = useState<MessageRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<MessageRow | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch<{ messages: MessageRow[] }>("/api/admin/messages");
      setRows(data.messages);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "خطا در دریافت پیام‌ها.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const toggleRead = async (row: MessageRow) => {
    try {
      await apiFetch(`/api/admin/messages/${row.id}`, {
        method: "PATCH",
        body: JSON.stringify({ read: !row.read }),
      });
      setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, read: !r.read } : r)));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "به‌روزرسانی ناموفق بود.");
    }
  };

  const remove = async (row: MessageRow) => {
    try {
      await apiFetch(`/api/admin/messages/${row.id}`, { method: "DELETE" });
      toast.success("پیام حذف شد.");
      setDeleting(null);
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "حذف ناموفق بود.");
    }
  };

  const unread = rows.filter((r) => !r.read).length;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-black text-[#231F20]">پیام‌ها</h1>
          <p className="mt-1.5 text-[13px] leading-7 text-[#231F20]/60">
            پیام‌های دریافتی از فرم تماس وب‌سایت.
            {unread > 0
              ? ` ${unread.toLocaleString("fa-IR")} پیام خوانده‌نشده دارید.`
              : ""}
          </p>
        </div>
        <Button variant="outline" onClick={load} disabled={loading} className="border-line">
          <RefreshCw
            className={"h-4 w-4 " + (loading ? "animate-spin" : "")}
            aria-hidden="true"
          />
          بازخوانی
        </Button>
      </header>

      {loading && rows.length === 0 ? (
        <div className="flex items-center justify-center rounded-2xl border border-dashed border-line bg-white py-16 text-[#231F20]/50">
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
        </div>
      ) : rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-16 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#32707E]/10 text-[#32707E]">
            <Inbox className="h-5 w-5" aria-hidden="true" />
          </span>
          <p className="mt-4 text-[13px] text-[#231F20]/60">
            هنوز پیامی دریافت نشده است. پیام‌های تازه از فرم تماس سایت، اینجا نمایش داده
            می‌شوند.
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {rows.map((row) => (
            <li
              key={row.id}
              className={
                "rounded-2xl border bg-white p-5 transition-colors " +
                (row.read ? "border-line" : "border-[#32707E]/45 bg-[#32707E]/[0.03]")
              }
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h2 className="text-[14px] font-bold text-[#231F20]">{row.name}</h2>
                  {!row.read ? (
                    <Badge className="bg-[#32707E] text-white hover:bg-[#32707E]">جدید</Badge>
                  ) : null}
                </div>
                <span className="text-[11px] text-[#231F20]/45">
                  {faDateTime(row.createdAt)}
                </span>
              </div>
              <p dir="ltr" className="mt-1 text-left text-xs text-[#231F20]/60">
                {row.contact}
              </p>
              <p className="mt-3 whitespace-pre-line text-[13px] leading-7 text-[#231F20]/80">
                {row.message}
              </p>
              <div className="mt-4 flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 border-line text-xs"
                  onClick={() => toggleRead(row)}
                >
                  {row.read ? "علامت‌گذاری خوانده‌نشده" : "علامت‌گذاری خوانده‌شده"}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 border-red-200 text-xs text-red-600 hover:bg-red-50"
                  onClick={() => setDeleting(row)}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  حذف
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <AlertDialog open={deleting !== null} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-right">حذف پیام</AlertDialogTitle>
            <AlertDialogDescription className="text-right text-[13px] leading-7">
              پیام «{deleting?.name}» برای همیشه حذف می‌شود. این عملیات بازگشت‌پذیر نیست.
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

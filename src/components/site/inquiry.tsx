"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { InquiryForm } from "./inquiry-form";

interface InquiryContextValue {
  open: (course?: string) => void;
}

const InquiryContext = createContext<InquiryContextValue>({ open: () => {} });

export function useInquiry() {
  return useContext(InquiryContext);
}

/** Global provider that opens the course-inquiry dialog from anywhere. */
export function InquiryProvider({ children }: { children: React.ReactNode }) {
  const [openState, setOpenState] = useState(false);
  const [course, setCourse] = useState<string | undefined>(undefined);

  const open = useCallback((c?: string) => {
    setCourse(c);
    setOpenState(true);
  }, []);

  const value = useMemo(() => ({ open }), [open]);

  return (
    <InquiryContext.Provider value={value}>
      {children}
      <Dialog open={openState} onOpenChange={setOpenState}>
        <DialogContent className="max-h-[92dvh] overflow-y-auto rounded-3xl p-6 sm:max-w-md sm:p-8">
          <DialogHeader className="text-start">
            <DialogTitle className="text-xl font-bold text-ink">
              درخواست مشاوره و ثبت‌نام
            </DialogTitle>
            <DialogDescription className="text-sm leading-7 text-ink-soft">
              مشخصات خود را بنویسید تا برای راهنمایی و پاسخ به پرسش‌هایتان با
              شما تماس بگیریم.
            </DialogDescription>
          </DialogHeader>
          <InquiryForm defaultCourse={course} />
        </DialogContent>
      </Dialog>
    </InquiryContext.Provider>
  );
}

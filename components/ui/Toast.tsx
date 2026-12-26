"use client";

import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";

type Toast = { id: number; message: string; kind: "error" | "success" };
type ToastFn = (message: string, kind?: Toast["kind"]) => void;

const ToastContext = createContext<ToastFn | null>(null);
const DismissContext = createContext<() => void>(() => {});

/** Full-width bar at the bottom of the screen, like the ordering app's error bar. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const show = useCallback<ToastFn>((message, kind = "error") => {
    window.clearTimeout(timer.current);
    setToast({ id: Date.now(), message, kind });
    timer.current = window.setTimeout(() => setToast(null), 3500);
  }, []);

  const dismiss = useCallback(() => {
    window.clearTimeout(timer.current);
    setToast(null);
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // A message belongs to the screen it was shown on: drop it when the page changes.
  const pathname = usePathname();
  const [shownOn, setShownOn] = useState(pathname);
  if (pathname !== shownOn) {
    setShownOn(pathname);
    if (toast?.kind === "error") setToast(null);
  }

  return (
    <ToastContext.Provider value={show}>
      <DismissContext.Provider value={dismiss}>{children}</DismissContext.Provider>
      <div aria-live="assertive" className="pointer-events-none fixed inset-x-0 bottom-0 z-[2000]">
        {toast && (
          <div
            key={toast.id}
            role="alert"
            className={`pointer-events-auto animate-[app-toast_.2s_ease-out] px-6 py-4 text-[15px] text-white ${
              toast.kind === "error" ? "bg-app-error" : "bg-[#2e9e5b]"
            }`}
          >
            {toast.message}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastFn {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
  return ctx;
}

/** Hide the current message, e.g. when moving to the next step on the same page. */
export function useDismissToast(): () => void {
  return useContext(DismissContext);
}

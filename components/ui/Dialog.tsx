"use client";

import type { ReactNode } from "react";
import { useDialog } from "./useDialog";

type Props = {
  open: boolean;
  onClose: () => void;
  /** Accessible name (visible title or aria-label). */
  labelledBy?: string;
  label?: string;
  children: ReactNode;
  /** "sheet": bottom sheet below md, centred card from md. "center": always centred. */
  variant?: "sheet" | "center";
  className?: string;
};

/**
 * Accessible modal: focus trap, Esc, backdrop click, scroll lock, focus restore.
 * Backdrop is the light grey veil used by the ordering app.
 */
export default function Dialog({ open, onClose, labelledBy, label, children, variant = "sheet", className = "" }: Props) {
  const ref = useDialog<HTMLDivElement>(open, onClose);
  if (!open) return null;

  const sheet = variant === "sheet";
  return (
    <div
      className={`fixed inset-0 z-[1000] flex justify-center bg-[rgb(120_120_120/0.55)] ${
        sheet ? "items-end md:items-center md:p-6" : "items-center p-4"
      }`}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        aria-label={label}
        tabIndex={-1}
        className={`relative flex max-h-[92vh] w-full flex-col overflow-hidden bg-white outline-none ${
          sheet
            ? "animate-[app-sheet-up_.25s_ease-out] rounded-t-[22px] md:max-h-[88vh] md:max-w-[560px] md:animate-[app-pop_.18s_ease-out] md:rounded-[22px]"
            : "max-w-[480px] animate-[app-pop_.18s_ease-out] rounded-[22px]"
        } ${className}`}
      >
        {children}
      </div>
    </div>
  );
}

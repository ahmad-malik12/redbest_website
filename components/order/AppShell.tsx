"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/**
 * Outer frame of the ordering app. On the desktop menu it is exactly one window tall,
 * so the banner stays put and the menu column and the cart scroll separately.
 * (Decided by path, not CSS :has(), because Next keeps visited pages hidden in the DOM.)
 */
export default function AppShell({ children }: { children: ReactNode }) {
  const fixed = usePathname() === "/order/menu";
  return (
    <div className={`app relative flex min-h-screen flex-col ${fixed ? "lg:h-screen lg:overflow-hidden" : ""}`}>{children}</div>
  );
}

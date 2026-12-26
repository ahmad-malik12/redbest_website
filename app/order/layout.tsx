import type { Metadata } from "next";
import { restaurant } from "@/data/restaurant";
import { CartProvider } from "@/lib/cart";
import { ToastProvider } from "@/components/ui/Toast";
import AppShell from "@/components/order/AppShell";
import AppBanner from "@/components/order/AppBanner";
import { BottomNav, DesktopHeader } from "@/components/order/AppNav";

export const metadata: Metadata = {
  title: `Order Online | ${restaurant.name}`,
  description: `Order pizzas, burgers, kebabs and desi food from ${restaurant.name} for collection, delivery or dine in.`,
};

/** Ordering site: own header/footer, separate from the landing page. */
export default function OrderLayout({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <ToastProvider>
        <AppShell>
          <AppBanner />
          <DesktopHeader />
          {/* flex-1 lets the start screen pin its footer to the bottom of the window. */}
          <div className="flex min-h-0 flex-1 flex-col *:w-full">{children}</div>
          <BottomNav />
        </AppShell>
      </ToastProvider>
    </CartProvider>
  );
}

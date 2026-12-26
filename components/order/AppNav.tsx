"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentType } from "react";
import { restaurant } from "@/data/restaurant";
import { useCart } from "@/lib/cart";
import { BagIcon, BookIcon, CartIcon, TagIcon, UserCogIcon } from "@/components/ui/icons";

type NavItem = { href: string; label: string; Icon: ComponentType<{ size?: number }>; desktop: boolean };

const ITEMS: NavItem[] = [
  { href: "/order/menu", label: "Menu", Icon: BookIcon, desktop: true },
  { href: "/order/cart", label: "Cart", Icon: CartIcon, desktop: false },
  { href: "/order/orders", label: "Orders", Icon: BagIcon, desktop: true },
  { href: "/order/promotions", label: "Promotion", Icon: TagIcon, desktop: true },
  { href: "/order/account", label: "Account", Icon: UserCogIcon, desktop: true },
];

/** The start screens (Delivery/Collection chooser, address entry) have no app navigation, as in the app. */
const BARE_PATHS = ["/order", "/order/select-address"];

function useActive() {
  const pathname = usePathname();
  return (href: string) => pathname === href || pathname.startsWith(`${href}/`);
}

function useBare() {
  return BARE_PATHS.includes(usePathname());
}

function CartBadge() {
  const { count } = useCart();
  if (count === 0) return null;
  return (
    <span className="absolute -top-1.5 -right-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#e5412d] px-1 text-[11px] font-bold text-white">
      {count > 99 ? "99+" : count}
      <span className="sr-only"> items</span>
    </span>
  );
}

/** Mobile bottom tab bar (Menu / Cart / Orders / Promotion / Account), as in the app. */
export function BottomNav() {
  const isActive = useActive();
  if (useBare()) return null;
  return (
    <>
    {/* Spacer so page content isn't hidden behind the fixed bar. */}
    <div aria-hidden className="h-[84px] shrink-0 lg:hidden" />
    <nav
      aria-label="App"
      className="fixed inset-x-0 bottom-0 z-[900] rounded-t-[18px] bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-6px_18px_rgb(244_133_45/0.12)] lg:hidden"
    >
      <ul className="flex">
        {ITEMS.map(({ href, label, Icon }) => {
          const active = isActive(href);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center gap-0.5 pt-2.5 pb-2 text-[13px] ${active ? "text-app-orange" : "text-app-muted"}`}
              >
                <span className="relative">
                  <Icon size={30} />
                  {href === "/order/cart" && <CartBadge />}
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
    </>
  );
}

/**
 * Desktop header. The app screenshots don't show desktop navigation,
 * so this is our own design in the app's style (cart lives in the sidebar).
 */
export function DesktopHeader() {
  const isActive = useActive();
  if (useBare()) return null;
  return (
    <header className="hidden border-b border-app-line bg-white lg:block">
      <div className="mx-auto flex h-[56px] max-w-[1600px] items-center justify-between px-5">
        <Link href="/" className="flex items-center gap-2.5 text-app-ink">
          <Image src={restaurant.images.logo} alt="" width={36} height={36} className="h-9 w-9 rounded-full" />
          <span className="text-[18px] font-bold">{restaurant.name}</span>
          <span className="sr-only">: back to website</span>
        </Link>
        <nav aria-label="App">
          <ul className="flex items-center gap-1">
            {ITEMS.filter((i) => i.desktop).map(({ href, label, Icon }) => {
              const active = isActive(href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-2 rounded-full px-4 py-2 text-[15px] transition-colors ${
                      active ? "bg-[#fff3ea] text-app-orange" : "text-app-muted hover:text-app-ink"
                    }`}
                  >
                    <Icon size={20} />
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}

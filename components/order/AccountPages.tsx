"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { restaurant } from "@/data/restaurant";
import { useCart } from "@/lib/cart";
import { afterLoginStore, formatPhone, signOut, useOrders, useUser, userStore } from "@/lib/account";
import { formatDateTime } from "@/lib/hours";
import { useHydrated } from "@/lib/persistent-store";
import { cartCount, formatPrice } from "@/lib/pricing";
import { useToast } from "@/components/ui/Toast";
import { BagIcon, ChevronDownIcon, LogoutIcon, TagIcon, UserCogIcon } from "@/components/ui/icons";
import OrderDetails, { orderTypeLabel } from "./OrderDetails";
import PageHeader from "./PageHeader";

function Wrap({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <PageHeader title={title} backHref="/order/menu" />
      <div className="mx-auto max-w-[720px] px-2 pt-4 pb-6">{children}</div>
    </>
  );
}

function SignInPrompt({ icon, text, next }: { icon: React.ReactNode; text: string; next: string }) {
  const router = useRouter();
  return (
    <div className="app-card px-6 py-12 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#fff3ea] text-app-orange">{icon}</div>
      <p className="mt-4 text-[18px] font-bold text-app-ink">Sign in to continue</p>
      <p className="mt-1 text-[15px] text-app-muted">{text}</p>
      <button
        type="button"
        className="app-btn mt-6 px-10"
        onClick={() => {
          afterLoginStore.set(next);
          router.push("/order/login");
        }}
      >
        Sign in
      </button>
    </div>
  );
}

// ---------------- Account ----------------

export function AccountView() {
  const hydrated = useHydrated();
  const user = useUser();
  const orders = useOrders();
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  if (!hydrated) return <Wrap title="Account">{null}</Wrap>;
  if (!user)
    return (
      <Wrap title="Account">
        <SignInPrompt icon={<UserCogIcon size={30} />} text="Sign in with your mobile number to manage your details." next="/order/account" />
      </Wrap>
    );

  function save(e: FormEvent) {
    e.preventDefault();
    if (!user) return;
    if (name.trim().length < 2) return toast("Please enter your name");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return toast("Enter a valid email address");
    userStore.set({ ...user, name: name.trim(), email: email.trim() });
    setEditing(false);
    toast("Details saved", "success");
  }

  return (
    <Wrap title="Account">
      <div className="app-card flex items-center gap-4 px-5 py-5">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-app-gradient text-[22px] font-bold text-white">
          {(user.name || "?").charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0">
          <p className="truncate text-[19px] font-bold text-app-ink">{user.name}</p>
          <p className="text-[15px] text-app-muted">{formatPhone(user.phone)}</p>
        </div>
      </div>

      <section className="app-card mt-3 px-5 py-5" aria-labelledby="acc-details">
        <div className="flex items-center justify-between">
          <h2 id="acc-details" className="text-[18px] font-bold text-app-ink">
            My details
          </h2>
          {!editing && (
            <button
              type="button"
              className="cursor-pointer text-[14px] font-bold text-app-orange"
              onClick={() => {
                setName(user.name);
                setEmail(user.email);
                setEditing(true);
              }}
            >
              Edit
            </button>
          )}
        </div>
        {editing ? (
          <form onSubmit={save} noValidate className="mt-4 space-y-4">
            <div>
              <label htmlFor="acc-name" className="app-label">
                Name
              </label>
              <input id="acc-name" className="app-input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
            </div>
            <div>
              <label htmlFor="acc-email" className="app-label">
                Email
              </label>
              <input id="acc-email" type="email" className="app-input" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
            </div>
            <div className="flex gap-3">
              <button type="button" className="app-btn-outline flex-1" onClick={() => setEditing(false)}>
                Cancel
              </button>
              <button type="submit" className="app-btn flex-1">
                Save
              </button>
            </div>
          </form>
        ) : (
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[15px]">
            <dt className="text-app-muted">Name</dt>
            <dd>{user.name}</dd>
            <dt className="text-app-muted">Mobile</dt>
            <dd>{formatPhone(user.phone)}</dd>
            <dt className="text-app-muted">Email</dt>
            <dd className="break-all">{user.email}</dd>
          </dl>
        )}
      </section>

      <section className="app-card mt-3 px-5 py-5" aria-labelledby="acc-address">
        <div className="flex items-center justify-between">
          <h2 id="acc-address" className="text-[18px] font-bold text-app-ink">
            Saved address
          </h2>
          {user.address && (
            <button type="button" className="cursor-pointer text-[14px] font-bold text-app-orange" onClick={() => userStore.set({ ...user, address: null })}>
              Remove
            </button>
          )}
        </div>
        <p className="mt-2 text-[15px] text-app-text">
          {user.address
            ? [user.address.line1, user.address.line2, user.address.town, user.address.eircode].filter(Boolean).join(", ")
            : "No saved address yet. It's saved when you place a delivery order."}
        </p>
      </section>

      <nav className="app-card mt-3 divide-y divide-app-line" aria-label="Account links">
        <Link href="/order/orders" className="flex items-center gap-3 px-5 py-4 text-[16px]">
          <BagIcon size={22} className="text-app-orange" /> My orders
          <span className="ml-auto text-[14px] text-app-muted">{orders.length}</span>
        </Link>
        <Link href="/order/promotions" className="flex items-center gap-3 px-5 py-4 text-[16px]">
          <TagIcon size={22} className="text-app-orange" /> Promotions
        </Link>
        <button type="button" onClick={signOut} className="flex w-full cursor-pointer items-center gap-3 px-5 py-4 text-left text-[16px] text-app-error">
          <LogoutIcon size={22} /> Sign out
        </button>
      </nav>
      <p className="mt-4 text-center text-[12px] text-app-muted">Demo account: stored only in this browser.</p>
    </Wrap>
  );
}

// ---------------- Orders ----------------

export function OrdersView() {
  const hydrated = useHydrated();
  const user = useUser();
  const orders = useOrders();
  const { replace, lines } = useCart();
  const toast = useToast();
  const router = useRouter();
  const [openId, setOpenId] = useState<string | null>(null);

  if (!hydrated) return <Wrap title="Orders">{null}</Wrap>;
  if (!user)
    return (
      <Wrap title="Orders">
        <SignInPrompt icon={<BagIcon size={30} />} text="Sign in to see your orders." next="/order/orders" />
      </Wrap>
    );

  // Demo: one device = one customer, so show every order stored in this browser.
  const mine = orders;

  if (mine.length === 0)
    return (
      <Wrap title="Orders">
        <div className="app-card px-6 py-12 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#fff3ea] text-app-orange">
            <BagIcon size={30} />
          </div>
          <p className="mt-4 text-[18px] font-bold text-app-ink">No orders yet</p>
          <p className="mt-1 text-[15px] text-app-muted">Your orders will show up here.</p>
          <Link href="/order/menu" className="app-btn mt-6 px-10">
            Start an order
          </Link>
        </div>
      </Wrap>
    );

  return (
    <Wrap title="Orders">
      <ul className="space-y-3">
        {mine.map((o) => {
          const open = openId === o.id;
          return (
            <li key={o.id} className="app-card">
              <button
                type="button"
                onClick={() => setOpenId(open ? null : o.id)}
                aria-expanded={open}
                aria-controls={`order-${o.id}`}
                className="flex w-full cursor-pointer items-center gap-3 px-5 py-4 text-left"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-[17px] font-bold text-app-ink">
                    {o.number} <span className="ml-1 rounded-full bg-[#e7f6ee] px-2 py-0.5 text-[12px] font-normal text-[#2e9e5b]">Placed</span>
                  </p>
                  <p className="text-[14px] text-app-muted">
                    {formatDateTime(new Date(o.createdAt))} · {orderTypeLabel(o)} · {cartCount(o.lines)} items
                  </p>
                </div>
                <span className="text-[16px] font-bold text-app-price">{formatPrice(o.totals.total)}</span>
                <ChevronDownIcon size={20} className={`text-app-muted transition-transform ${open ? "rotate-180" : ""}`} />
              </button>
              {open && (
                <div id={`order-${o.id}`} className="border-t border-app-line px-5 py-4">
                  <OrderDetails order={o} />
                  <button
                    type="button"
                    className="app-btn mt-4 w-full"
                    onClick={() => {
                      if (lines.length > 0 && !window.confirm("Replace the items in your cart with this order?")) return;
                      replace(o.lines.map((l) => ({ ...l })));
                      toast("Items added to your cart", "success");
                      router.push("/order/menu");
                    }}
                  >
                    Order again
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </Wrap>
  );
}

// ---------------- Promotions ----------------

/** The app has a Promotion tab; neither site lists any offers, so it shows an empty state. */
export function PromotionsView() {
  return (
    <Wrap title="Promotion">
      <div className="app-card px-6 py-12 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#fff3ea] text-app-orange">
          <TagIcon size={30} />
        </div>
        <p className="mt-4 text-[18px] font-bold text-app-ink">No promotions right now</p>
        <p className="mt-1 text-[15px] text-app-muted">Check back soon for offers from {restaurant.name}.</p>
        <Link href="/order/menu" className="app-btn mt-6 px-10">
          Browse the menu
        </Link>
      </div>
    </Wrap>
  );
}

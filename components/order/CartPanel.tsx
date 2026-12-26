"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { restaurant } from "@/data/restaurant";
import { useCart } from "@/lib/cart";
import { afterLoginStore, useUser } from "@/lib/account";
import { useHydrated } from "@/lib/persistent-store";
import { amountToMinimum, describeOptions, formatPrice, lineTotal, meetsMinimum } from "@/lib/pricing";
import Dialog from "@/components/ui/Dialog";
import Stepper from "@/components/ui/Stepper";
import { TrashIcon } from "@/components/ui/icons";

/** Orange cart with bubbles (empty-cart illustration, drawn after the app's). */
function EmptyCartArt() {
  return (
    <svg width="150" height="120" viewBox="0 0 150 120" aria-hidden className="text-[#ee6a2c]">
      <path d="M6 30h16l18 52h62l14-40H48" fill="none" stroke="currentColor" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M62 52h36M66 66h28" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
      <circle cx="54" cy="104" r="9" fill="currentColor" />
      <circle cx="96" cy="104" r="9" fill="currentColor" />
      <circle cx="74" cy="22" r="10" fill="currentColor" />
      <circle cx="96" cy="14" r="8" fill="currentColor" />
      <circle cx="116" cy="22" r="7" fill="currentColor" />
      <circle cx="90" cy="32" r="7" fill="currentColor" />
      <circle cx="110" cy="36" r="6" fill="currentColor" />
      <circle cx="128" cy="34" r="5" fill="currentColor" />
      <circle cx="132" cy="18" r="4" fill="currentColor" />
    </svg>
  );
}

type Props = { variant?: "sidebar" | "page" };

export default function CartPanel({ variant = "sidebar" }: Props) {
  const { lines, subtotal, setQuantity, clear } = useCart();
  const user = useUser();
  const hydrated = useHydrated();
  const router = useRouter();
  const [confirmClear, setConfirmClear] = useState(false);
  const canCheckout = lines.length > 0 && meetsMinimum(subtotal);
  const minLabel = formatPrice(restaurant.ordering.minimumOrderCents);

  function checkout() {
    if (!canCheckout) return;
    if (!user) {
      afterLoginStore.set("/order/checkout");
      router.push("/order/login");
      return;
    }
    router.push("/order/checkout");
  }

  const empty = hydrated && lines.length === 0;

  return (
    <section
      aria-labelledby="cart-title"
      className={`app-card flex flex-col ${variant === "sidebar" ? "h-full" : "min-h-[calc(100vh-190px)]"}`}
    >
      {empty ? (
        <>
          <h2 id="cart-title" className="pt-14 text-center text-[20px] font-bold text-app-ink">
            Cart
          </h2>
          <div className="flex flex-1 flex-col items-center justify-center gap-2 px-4 py-10 text-center">
            <EmptyCartArt />
            <p className="mt-6 text-[18px] font-bold text-app-ink">Fill your cart</p>
            <p className="text-[15px] text-app-ink">Your cart is empty</p>
          </div>
          <p className="px-4 pb-6 text-center text-[15px] font-bold text-app-price">*minimum order amount {minLabel}</p>
        </>
      ) : (
        <>
          <div className="relative flex items-center justify-center px-4 pt-5 pb-3">
            <h2 id="cart-title" className="text-[22px] font-bold text-app-ink">
              My Cart
            </h2>
            {lines.length > 0 && (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="absolute right-3 flex h-10 w-10 cursor-pointer items-center justify-center text-[#f07a3a]"
                aria-label="Empty cart"
              >
                <TrashIcon size={26} />
              </button>
            )}
          </div>

          <ul className="flex-1 space-y-3 overflow-y-auto px-3 py-1">
            {lines.map((line) => (
              <li key={line.key} className="rounded-[10px] bg-app-panel px-3 py-3 shadow-[0_2px_6px_rgb(0_0_0/0.10)]">
                <div className="flex items-center gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-[16px] text-app-text">{line.name}</p>
                    {line.options.length > 0 && (
                      <p className="mt-1.5 text-[13px] leading-snug text-app-faint">{describeOptions(line.options)}</p>
                    )}
                    {line.note && <p className="mt-1 text-[13px] text-app-faint italic">“{line.note}”</p>}
                    <p className="mt-1.5 text-[16px] text-app-price">{formatPrice(lineTotal(line))}</p>
                  </div>
                  <Stepper
                    look="round"
                    label={line.name}
                    value={line.quantity}
                    onDecrement={() => setQuantity(line.key, line.quantity - 1)}
                    onIncrement={() => setQuantity(line.key, line.quantity + 1)}
                    canIncrement={line.quantity < 99}
                  />
                </div>
              </li>
            ))}
          </ul>

          <div className="mx-3 mt-4 border-t-2 border-dashed border-[#cfcfcf] pt-3 pb-4">
            <div className="flex justify-between text-[18px] font-bold text-app-orange">
              <span>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <p className="mt-5 text-center text-[15px] text-app-orange">*minimum order amount {minLabel}</p>
            {lines.length > 0 && !meetsMinimum(subtotal) && (
              <p className="mt-1 text-center text-[13px] text-app-muted">
                Add {formatPrice(amountToMinimum(subtotal))} more to check out.
              </p>
            )}
            <button
              type="button"
              onClick={checkout}
              disabled={!canCheckout}
              className="app-btn mt-3 h-[44px] w-full text-[18px]"
            >
              Checkout
            </button>
          </div>
        </>
      )}

      <Dialog open={confirmClear} onClose={() => setConfirmClear(false)} variant="center" labelledBy="clear-cart-title">
        <div className="p-6 text-center">
          <h3 id="clear-cart-title" className="text-[20px] font-bold text-app-ink">
            Empty your cart?
          </h3>
          <p className="mt-2 text-[15px] text-app-muted">All items will be removed.</p>
          <div className="mt-6 flex gap-3">
            <button type="button" className="app-btn-outline flex-1" onClick={() => setConfirmClear(false)}>
              Cancel
            </button>
            <button
              type="button"
              className="app-btn flex-1"
              onClick={() => {
                clear();
                setConfirmClear(false);
              }}
            >
              Empty cart
            </button>
          </div>
        </div>
      </Dialog>
    </section>
  );
}

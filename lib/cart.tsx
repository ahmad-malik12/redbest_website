"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { createPersistentStore, useStore } from "./persistent-store";
import { cartCount, cartSubtotal, type CartLine } from "./pricing";

const EMPTY: CartLine[] = [];
export const cartStore = createPersistentStore<CartLine[]>("rb-cart", EMPTY);

type CartContextValue = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  add: (line: CartLine) => void;
  setQuantity: (key: string, quantity: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  replace: (lines: CartLine[]) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const lines = useStore(cartStore);

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      count: cartCount(lines),
      subtotal: cartSubtotal(lines),
      add: (line) =>
        cartStore.set((prev) => {
          const existing = prev.find((l) => l.key === line.key);
          if (!existing) return [...prev, line];
          return prev.map((l) => (l.key === line.key ? { ...l, quantity: l.quantity + line.quantity } : l));
        }),
      setQuantity: (key, quantity) =>
        cartStore.set((prev) =>
          quantity <= 0 ? prev.filter((l) => l.key !== key) : prev.map((l) => (l.key === key ? { ...l, quantity } : l)),
        ),
      remove: (key) => cartStore.set((prev) => prev.filter((l) => l.key !== key)),
      clear: () => cartStore.set(EMPTY),
      replace: (next) => cartStore.set(next),
    }),
    [lines],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}

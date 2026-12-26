"use client";

/**
 * Fake account + order history, stored in the browser only.
 * Frontend demo: there is no server, no real login and no real orders.
 */
import type { ServiceType } from "@/data/restaurant";
import { createPersistentStore, useStore } from "./persistent-store";
import type { CartLine, OrderTotals } from "./pricing";

export type Address = {
  line1: string;
  line2: string;
  town: string;
  eircode: string;
  instructions: string;
};

export type User = {
  phone: string; // E.164, e.g. +353871234567
  name: string;
  email: string;
  address: Address | null;
  createdAt: string;
};

export type PaymentMethod = "cash" | "card";

export type Order = {
  id: string;
  number: string;
  createdAt: string;
  type: ServiceType;
  customer: { name: string; phone: string; email: string };
  address: Address | null;
  guests: number | null;
  time: { kind: "asap" } | { kind: "scheduled"; at: string };
  estimatedAt: string;
  payment: PaymentMethod;
  notes: string;
  lines: CartLine[];
  totals: OrderTotals;
};

export const userStore = createPersistentStore<User | null>("rb-user", null);
export const ordersStore = createPersistentStore<Order[]>("rb-orders", []);
/** Where to go after login (e.g. checkout). Session only. */
export const afterLoginStore = createPersistentStore<string | null>("rb-after-login", null, "session");
/** Id of the order to show on /order/confirmation. Session only. */
export const lastOrderStore = createPersistentStore<string | null>("rb-last-order", null, "session");

export const useUser = () => useStore(userStore);
export const useOrders = () => useStore(ordersStore);

export function signOut() {
  userStore.set(null);
}

/** "+353 87 123 4567" */
export function formatPhone(e164: string): string {
  const m = /^\+353(\d{2})(\d{3})(\d{3,4})$/.exec(e164);
  return m ? `+353 ${m[1]} ${m[2]} ${m[3]}` : e164;
}

/** Irish mobile: 08x xxx xxxx, 8x xxx xxxx or +353 8x xxx xxxx. Returns E.164 or null. */
export function normaliseIrishMobile(input: string): string | null {
  const digits = input.replace(/[\s()-]/g, "");
  const m = /^(?:\+353|00353|0)?(8[35679]\d{7})$/.exec(digits);
  return m ? `+353${m[1]}` : null;
}

/** Fake order number, e.g. "RB-48213". */
export function makeOrderNumber(): string {
  return `RB-${Math.floor(10000 + Math.random() * 90000)}`;
}

/**
 * ALL money calculations for the ordering site. Every amount is an integer number of cents.
 */
import { restaurant } from "@/data/restaurant";
import type { MenuItem, OptionGroup } from "./menu-types";

/** groupId -> optionId -> quantity picked. */
export type Selections = Record<string, Record<string, number>>;

export type CartOption = { groupName: string; name: string; price: number; quantity: number };

export type CartLine = {
  /** itemId + chosen options + note: identical configurations merge. */
  key: string;
  itemId: string;
  name: string;
  basePrice: number;
  options: CartOption[];
  /** basePrice + all option prices × their quantities. */
  unitPrice: number;
  quantity: number;
  note: string;
};

// ---------- Formatting (Zouq app style: "€12,95") ----------

export function formatPrice(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(cents);
  const euros = Math.floor(abs / 100).toString();
  const rest = (abs % 100).toString().padStart(2, "0");
  return `${sign}€${euros},${rest}`;
}

/** Option price as shown next to a choice: "€0,00" or "+€2,00". */
export function formatOptionPrice(cents: number): string {
  return cents > 0 ? `+${formatPrice(cents)}` : formatPrice(cents);
}

// ---------- Item configuration ----------

export function groupCount(selections: Selections, groupId: string): number {
  return Object.values(selections[groupId] ?? {}).reduce((a, b) => a + b, 0);
}

export function optionQuantity(selections: Selections, groupId: string, optionId: string): number {
  return selections[groupId]?.[optionId] ?? 0;
}

/** True when some option costs extra: the app then shows "From €x". */
export function hasPricedOptions(item: MenuItem): boolean {
  return item.optionGroups.some((g) => g.options.some((o) => o.price > 0));
}

export function optionsTotal(item: MenuItem, selections: Selections): number {
  let total = 0;
  for (const g of item.optionGroups) {
    for (const o of g.options) total += o.price * optionQuantity(selections, g.id, o.id);
  }
  return total;
}

export function unitPrice(item: MenuItem, selections: Selections): number {
  return item.price + optionsTotal(item, selections);
}

/** Minimum number of picks a group needs before Add to Cart. */
export function requiredPicks(g: OptionGroup): number {
  if (!g.required) return 0;
  return g.type === "single" ? 1 : Math.max(g.min, 1);
}

export function canIncrement(g: OptionGroup, selections: Selections, optionId: string): boolean {
  if (g.type === "single") return true; // replaces the current choice
  return groupCount(selections, g.id) < g.max && optionQuantity(selections, g.id, optionId) < g.maxEach;
}

/**
 * Returns a new Selections with one option changed.
 * single: picks it (or clears it if already picked and the group is optional).
 * multiple: adds `delta` (±1), respecting max and maxEach.
 */
export function changeSelection(
  g: OptionGroup,
  selections: Selections,
  optionId: string,
  delta: 1 | -1,
): Selections {
  const current = { ...(selections[g.id] ?? {}) };
  if (g.type === "single") {
    const already = current[optionId] === 1;
    if (already && !g.required) return { ...selections, [g.id]: {} };
    return { ...selections, [g.id]: { [optionId]: 1 } };
  }
  const q = current[optionId] ?? 0;
  if (delta > 0 && !canIncrement(g, selections, optionId)) return selections;
  const next = Math.max(0, q + delta);
  if (next === 0) delete current[optionId];
  else current[optionId] = next;
  return { ...selections, [g.id]: current };
}

export type SelectionError = { groupId: string; message: string };

/** First unmet rule, or null when the item can be added. Message text matches the Zouq app. */
export function validateSelections(item: MenuItem, selections: Selections): SelectionError | null {
  for (const g of item.optionGroups) {
    const count = groupCount(selections, g.id);
    const need = requiredPicks(g);
    if (count < need) {
      return {
        groupId: g.id,
        message:
          g.type === "single" || need === 1
            ? `Choose a variation from ${g.name}`
            : `Choose at least ${need} options from ${g.name}`,
      };
    }
    if (g.type === "multiple" && count > g.max) {
      return { groupId: g.id, message: `Choose at most ${g.max} options from ${g.name}` };
    }
  }
  return null;
}

/** Hint under a multiple-choice group title (Red Best app wording). */
export function groupHint(g: OptionGroup): string | null {
  if (g.type !== "multiple") return null;
  const min = g.required ? Math.max(g.min, 1) : 1;
  return min === g.max
    ? `You need to select ${g.max} options`
    : `You need to select minimum ${min} to maximum ${g.max} options`;
}

export function buildCartLine(item: MenuItem, selections: Selections, quantity: number, note: string): CartLine {
  const options: CartOption[] = [];
  for (const g of item.optionGroups) {
    for (const o of g.options) {
      const q = optionQuantity(selections, g.id, o.id);
      if (q > 0) options.push({ groupName: g.name, name: o.name, price: o.price, quantity: q });
    }
  }
  const trimmedNote = note.trim();
  const keyParts = [
    item.id,
    ...item.optionGroups.flatMap((g) =>
      Object.entries(selections[g.id] ?? {})
        .filter(([, q]) => q > 0)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([id, q]) => `${id}x${q}`),
    ),
    trimmedNote,
  ];
  return {
    key: keyParts.join("|"),
    itemId: item.id,
    name: item.name,
    basePrice: item.price,
    options,
    unitPrice: unitPrice(item, selections),
    quantity,
    note: trimmedNote,
  };
}

/** "With Salad - €0,00 No Sauce - €0,00" (cart line summary, as in the app). */
export function describeOptions(options: CartOption[]): string {
  return options
    .map((o) => `${o.quantity > 1 ? `${o.quantity}x ` : ""}${o.name} - ${formatPrice(o.price * o.quantity)}`)
    .join(" ");
}

// ---------- Cart / order totals ----------

export function lineTotal(line: CartLine): number {
  return line.unitPrice * line.quantity;
}

export function cartSubtotal(lines: CartLine[]): number {
  return lines.reduce((sum, l) => sum + lineTotal(l), 0);
}

export function cartCount(lines: CartLine[]): number {
  return lines.reduce((sum, l) => sum + l.quantity, 0);
}

export function meetsMinimum(subtotal: number): boolean {
  return subtotal >= restaurant.ordering.minimumOrderCents;
}

export function amountToMinimum(subtotal: number): number {
  return Math.max(0, restaurant.ordering.minimumOrderCents - subtotal);
}

/** Neither original site charges a delivery fee or offers discounts, so total = subtotal. */
export type OrderTotals = { subtotal: number; total: number };

export function orderTotals(lines: CartLine[]): OrderTotals {
  const subtotal = cartSubtotal(lines);
  return { subtotal, total: subtotal };
}

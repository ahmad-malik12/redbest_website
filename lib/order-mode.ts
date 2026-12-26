"use client";

/**
 * What the customer picked on the start screen: Delivery (with an address) or Collection.
 * Stored in the browser only, like the rest of this frontend demo.
 */
import type { Address } from "./account";
import { createPersistentStore, useStore } from "./persistent-store";

export type OrderMode = { type: "collection"; address: null } | { type: "delivery"; address: Address };

export const orderModeStore = createPersistentStore<OrderMode | null>("rb-order-mode", null);

/** Text typed on the "Please Enter your address" step, carried to the address form. Session only. */
export const addressSearchStore = createPersistentStore<string>("rb-address-search", "", "session");

export const useOrderMode = () => useStore(orderModeStore);

export const EMPTY_ADDRESS: Address = { line1: "", line2: "", town: "", eircode: "", instructions: "" };

/**
 * Pre-fill the address form from the search text. There is no address lookup
 * service (frontend only), so "MDA Road, Clondalkin, D22 X2Y3" is split on commas:
 * a leading house number goes to House, then street, town and anything Eircode-shaped.
 */
export function addressFromSearch(text: string): Address {
  const parts = text
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
  const out: Address = { ...EMPTY_ADDRESS };
  const eircodeIdx = parts.findIndex((p) => EIRCODE_RE.test(p));
  if (eircodeIdx >= 0) out.eircode = parts.splice(eircodeIdx, 1)[0].toUpperCase();
  const first = parts.shift() ?? "";
  const num = /^(\d+[a-z]?)\s+(.+)$/i.exec(first);
  if (num) {
    out.line2 = num[1];
    out.line1 = num[2];
  } else {
    out.line1 = first;
  }
  out.town = parts.filter((p) => !/^(co\.?\s|county\s|ireland$)/i.test(p))[0] ?? "";
  return out;
}

/** Irish Eircode, e.g. D22 X2Y3. */
export const EIRCODE_RE = /^(?:[AC-FHKNPRTV-Y]\d{2}|D6W)\s?[0-9AC-FHKNPRTV-Y]{4}$/i;

/**
 * Which delivery step to show: null = the search box, an Address = the address form
 * pre-filled with it. Kept in a store (not component state) because Next keeps a left
 * page's state alive; the Delivery button resets it so the flow always starts at step 1.
 */
export const addressStepStore = createPersistentStore<Address | null>("rb-address-step", null, "session");

type NominatimAddress = Partial<
  Record<"house_number" | "road" | "suburb" | "neighbourhood" | "village" | "town" | "city" | "postcode", string>
>;

/**
 * Turn coordinates into "12 Main Street, Clondalkin, D22 X2Y3" using OpenStreetMap's
 * free Nominatim reverse geocoder (no API key, called from the browser).
 */
export async function reverseGeocode(lat: number, lon: number, signal?: AbortSignal): Promise<string> {
  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&accept-language=en&lat=${lat}&lon=${lon}`;
  const res = await fetch(url, { signal, headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`Reverse geocoding failed (${res.status})`);
  const data = (await res.json()) as { address?: NominatimAddress; display_name?: string };
  const a = data.address;
  if (!a) throw new Error("No address found for this location");
  const street = [a.house_number, a.road].filter(Boolean).join(" ");
  const town = a.suburb ?? a.town ?? a.village ?? a.city ?? a.neighbourhood ?? "";
  const parts = [street, town, a.postcode ?? ""].filter(Boolean);
  if (parts.length === 0) throw new Error("No address found for this location");
  return parts.join(", ");
}

/** Browser geolocation as a promise. */
export function currentPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) {
      reject(new Error("unsupported"));
      return;
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 15_000, maximumAge: 60_000 });
  });
}

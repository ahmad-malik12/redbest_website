/**
 * Allergen display config. Keys are the raw allergen names from menu.json.
 *
 * ICONS: when the SVGs arrive, put them in /public/icons/allergens/ and set
 * `icon` below (e.g. "/icons/allergens/milk.svg"). Until then a coloured
 * placeholder circle with the first letter is shown.
 */
export type AllergenInfo = {
  label: string;
  icon: string | null;
  /** Placeholder circle colour (from the ordering-app screenshots where visible). */
  color: string;
  /** Chip background in the item popup. */
  chipBg: string;
};

export const ALLERGENS: Record<string, AllergenInfo> = {
  milk: { label: "milk", icon: null, color: "#8f89af", chipBg: "#e3def3" },
  nuts: { label: "nuts", icon: null, color: "#b98a6a", chipBg: "#f1e2d6" },
  gluten: { label: "gluten", icon: null, color: "#d4ad35", chipBg: "#f6ebc6" },
  eggs: { label: "eggs", icon: null, color: "#e0a03a", chipBg: "#f8e6c8" },
  soya: { label: "soya", icon: null, color: "#7fa35b", chipBg: "#e2eed5" },
  fish: { label: "fish", icon: null, color: "#4f8fbf", chipBg: "#d9e8f3" },
};

const FALLBACK: AllergenInfo = { label: "", icon: null, color: "#9a9a9a", chipBg: "#ececec" };

export function allergenInfo(name: string): AllergenInfo {
  return ALLERGENS[name.toLowerCase()] ?? { ...FALLBACK, label: name };
}

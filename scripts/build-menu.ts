/**
 * Builds /data/menu.json from the two raw ordering-app API dumps.
 *
 *   node --experimental-strip-types scripts/build-menu.ts
 *
 * Raw format (both files, identical schema):
 *   Menu[] -> { id, name, enabled, categories[] }
 *   Category -> { id, name, description|null, product[] }
 *   Product  -> { id, name, description|null, price (float EUR), allergen_info: string[],
 *                 vegetarian 0|1, variations[] }
 *   Variation (option group) -> { id, name, type "Single"|"Multiple", required 0|1,
 *                 minimum, maximum, maximum_each, options[] }
 *   Option -> { option_id, option_name, price (string EUR, e.g. "2.99"), variations[] (always empty) }
 *
 * Names, descriptions, prices and options are copied verbatim. Prices are converted
 * to integer cents by exact decimal parsing (no float rounding); the script throws if
 * any price has more than 2 decimals.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

// ---- Category selection (edit these lists, then re-run) --------------------
/** Zouq: which raw menu to read. All of its categories are used. */
const ZOUQ_MENU_NAME = "Zouq (Online)";
const ZOUQ_CATEGORIES = [
  "Appetizers",
  "BBQ Grill Specialities",
  "Combo Platters",
  "Zouq Tawa Speciality",
  "Traditional Favourites",
  "Chef House Specialities",
  "Tikka Khazana Dishes",
  "Biryani Dishes",
  "Vegetable Dishes",
  "Chinese Dishes",
  "Sides & Breads",
  "Dips & Sauces",
  "Kids Menu",
  "Tea and Coffee",
  // Merged into Red Best categories, see MERGE_INTO:
  "Desserts",
  "Soft Drinks",
];
/** Red Best: fast-food categories (all of them). */
const REDBEST_MENU_NAME = "Red Best Pizza （Online)";
const REDBEST_CATEGORIES = [
  "Special Offers",
  "Pizza Deals",
  '9" Pizza',
  "12” Pizza",
  '16" Pizza',
  "Create Your Own Pizza",
  "Half & Half",
  "Calzone",
  "Burgers",
  "Pitta Kebab",
  "Kebab Box",
  "Kebab Wrap",
  "Shawarma",
  "Munchi Box",
  "Spice Bags",
  "Loaded Chips",
  "Twisty Bites",
  "Chicken Sides",
  "Sides",
  "Kids Deals",
  "Desserts",
  "Milkshake",
  "Dips",
  "Soft Drinks",
];
/** Category renames, applied by raw name per source. */
const RENAME: Record<"zouq" | "redbest", Record<string, string>> = {
  redbest: { "Soft Drinks": "Drinks" },
  zouq: {},
};
/** Zouq categories whose items are appended to an existing Red Best category (by final name). */
const MERGE_INTO: Record<string, string> = {
  Desserts: "Desserts",
  "Soft Drinks": "Drinks",
};
/** Branding: "Zouq" in any copied text becomes "Red Best". */
const rebrand = (s: string) => s.replace(/Zouq/g, "Red Best").replace(/ZOUQ/g, "RED BEST");
/** Which source comes first in the final menu. */
const ORDER: Array<"redbest" | "zouq"> = ["zouq", "redbest"]; // desi dishes first, then fast food

// ---- Raw types -------------------------------------------------------------
type RawOption = { option_id: number; option_name: string; price: string; variations: RawGroup[] };
type RawGroup = {
  id: number;
  name: string;
  type: "Single" | "Multiple";
  required: 0 | 1;
  minimum: number;
  maximum: number;
  maximum_each: number;
  options: RawOption[];
};
type RawProduct = {
  id: number;
  name: string;
  description: string | null;
  price: number;
  allergen_info: string[] | null;
  vegetarian: 0 | 1;
  variations: RawGroup[] | null;
};
type RawCategory = { id: number; name: string; description: string | null; product: RawProduct[] };
type RawMenu = { id: number; name: string; categories: RawCategory[] };

// ---- Output types (mirrored in lib/menu-types.ts later) --------------------
export type Option = { id: string; name: string; price: number };
export type OptionGroup = {
  id: string;
  name: string;
  type: "single" | "multiple";
  required: boolean;
  min: number;
  max: number;
  /** How many times one option may be picked (e.g. "double pepperoni"). 1 for single groups. */
  maxEach: number;
  options: Option[];
};
export type Item = {
  id: string;
  name: string;
  description: string;
  price: number;
  allergens: string[];
  vegetarian: boolean;
  optionGroups: OptionGroup[];
};
export type Category = {
  id: string;
  name: string;
  description: string;
  source: "zouq" | "redbest";
  items: Item[];
};
export type Menu = { currency: "EUR"; generatedFrom: string[]; categories: Category[] };

// ---- Helpers ---------------------------------------------------------------
/** Exact decimal-string -> cents. Throws on >2 decimals rather than rounding. */
function toCents(value: number | string, where: string): number {
  const s = typeof value === "number" ? String(value) : value.trim();
  const m = /^(\d+)(?:\.(\d{1,2}))?$/.exec(s);
  if (!m) throw new Error(`Unparseable/over-precise price "${s}" at ${where}`);
  return Number(m[1]) * 100 + Number((m[2] ?? "").padEnd(2, "0"));
}

function convertGroup(g: RawGroup, prefix: string, where: string): OptionGroup {
  if (g.options.some((o) => o.variations?.length)) {
    throw new Error(`Nested option groups not supported yet: ${where} / ${g.name}`);
  }
  const single = g.type === "Single";
  const required = g.required === 1;
  // Raw semantics, as used by the ordering app:
  //  Single:   pick exactly one if required, else zero or one. (raw min/max are 0 = unused)
  //  Multiple: `maximum` is the cap. `minimum` only binds when `required` is 1;
  //            optional groups carry minimum 1 but may be left empty.
  const min = single ? (required ? 1 : 0) : required ? g.minimum : 0;
  const max = single ? 1 : g.maximum;
  if (max < min) throw new Error(`max < min at ${where} / ${g.name}`);
  return {
    id: `${prefix}-g${g.id}`,
    name: g.name,
    type: single ? "single" : "multiple",
    required,
    min,
    max,
    maxEach: single ? 1 : g.maximum_each,
    options: g.options.map((o) => ({
      id: `${prefix}-o${o.option_id}`,
      name: rebrand(o.option_name),
      price: toCents(o.price, `${where} / ${g.name} / ${o.option_name}`),
    })),
  };
}

function pick(
  file: string,
  menuName: string,
  wanted: string[],
  source: "zouq" | "redbest",
  prefix: string,
): Array<Category & { rawName: string }> {
  const raw = JSON.parse(readFileSync(join(ROOT, file), "utf8")) as RawMenu[];
  const menu = raw.find((m) => m.name === menuName);
  if (!menu) throw new Error(`Menu "${menuName}" not found in ${file}`);
  const byName = new Map(menu.categories.map((c) => [c.name, c]));
  const missing = wanted.filter((n) => !byName.has(n));
  if (missing.length) throw new Error(`Categories not found in ${file}: ${missing.join(", ")}`);

  return wanted.map((name) => {
    const c = byName.get(name)!;
    return {
      id: `${prefix}-c${c.id}`,
      name: rebrand(RENAME[source][c.name] ?? c.name),
      description: rebrand(c.description ?? ""),
      rawName: c.name,
      source,
      items: c.product.map((p) => {
        const where = `${source} / ${c.name} / ${p.name}`;
        return {
          id: `${prefix}-${p.id}`,
          name: rebrand(p.name),
          description: rebrand(p.description ?? ""),
          price: toCents(p.price, where),
          allergens: [...(p.allergen_info ?? [])],
          vegetarian: p.vegetarian === 1,
          optionGroups: (p.variations ?? []).map((g) => convertGroup(g, prefix, where)),
        };
      }),
    };
  });
}

// ---- Build -----------------------------------------------------------------
const parts = {
  zouq: pick("reference/menu/zouq-menu-raw.json", ZOUQ_MENU_NAME, ZOUQ_CATEGORIES, "zouq", "z"),
  redbest: pick(
    "reference/menu/redbest-menu-raw.json",
    REDBEST_MENU_NAME,
    REDBEST_CATEGORIES,
    "redbest",
    "rb",
  ),
};
// Merge selected Zouq categories into Red Best ones, then drop them from the Zouq list.
for (const [zouqName, target] of Object.entries(MERGE_INTO)) {
  const from = parts.zouq.find((c) => c.rawName === zouqName);
  const into = parts.redbest.find((c) => c.name === target);
  if (!from || !into) throw new Error(`Merge ${zouqName} -> ${target}: category missing`);
  into.items.push(...from.items);
  parts.zouq = parts.zouq.filter((c) => c !== from);
}
const categories: Category[] = ORDER.flatMap((k) => parts[k]).map((c) => {
  const { rawName, ...rest } = c;
  void rawName;
  return rest;
});

const dupNames = categories
  .map((c) => c.name)
  .filter((n, i, a) => a.findIndex((x) => x.toLowerCase() === n.toLowerCase()) !== i);
if (dupNames.length) throw new Error(`Duplicate category names after merge: ${dupNames.join(", ")}`);

const menu: Menu = {
  currency: "EUR",
  generatedFrom: [
    `reference/menu/redbest-menu-raw.json :: ${REDBEST_MENU_NAME}`,
    `reference/menu/zouq-menu-raw.json :: ${ZOUQ_MENU_NAME}`,
  ],
  categories,
};

const out = join(ROOT, "data/menu.json");
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(menu, null, 2) + "\n");

const items = categories.flatMap((c) => c.items);
const allergens = [...new Set(items.flatMap((i) => i.allergens))].sort();
console.log(`Wrote ${out}`);
console.log(`${categories.length} categories, ${items.length} items, ` +
  `${items.reduce((n, i) => n + i.optionGroups.length, 0)} option groups`);
console.log(`Allergens used: ${allergens.join(", ") || "(none)"}`);
for (const c of categories) console.log(`  [${c.source}] ${c.name} (${c.items.length})`);

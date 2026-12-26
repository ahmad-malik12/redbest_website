import menuJson from "@/data/menu.json";
import type { Menu } from "./menu-types";

/** The full menu (server-side import; pass to client components as props). */
export const menu = menuJson as Menu;

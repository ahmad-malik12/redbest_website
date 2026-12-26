"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Category, MenuItem } from "@/lib/menu-types";
import { ArrowUpIcon, ChevronLeftIcon, ChevronRightIcon, CloseIcon, InfoIcon, SearchIcon, UtensilsIcon } from "@/components/ui/icons";
import ItemCard from "./ItemCard";
import ItemDialog from "./ItemDialog";
import { AllergenInfoDialog, RestaurantInfoDialog } from "./InfoDialogs";
import { ClosedNotice, OpenBadge } from "./OpenStatus";

const sectionId = (c: Category) => `cat-${c.id}`;

function matches(item: MenuItem, q: string) {
  return item.name.toLowerCase().includes(q) || item.description.toLowerCase().includes(q);
}

/**
 * On desktop the menu column scrolls on its own (#menu-scroll), so the banner and the cart
 * stay in place. On phones the whole page scrolls. Returns the element that scrolls, or null for the window.
 */
const MENU_SCROLL_ID = "menu-scroll"; // set on the column in app/order/menu/page.tsx
function menuScroller(): HTMLElement | null {
  const el = document.getElementById(MENU_SCROLL_ID);
  return el && getComputedStyle(el).overflowY !== "visible" ? el : null;
}
function scrollState() {
  const el = menuScroller();
  return el
    ? { top: el.scrollTop, viewTop: el.getBoundingClientRect().top, height: el.clientHeight, full: el.scrollHeight, target: el as HTMLElement | Window }
    : { top: window.scrollY, viewTop: 0, height: window.innerHeight, full: document.documentElement.scrollHeight, target: window as HTMLElement | Window };
}

export default function MenuView({ categories }: { categories: Category[] }) {
  const [active, setActive] = useState(categories[0]?.id ?? "");
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [openItem, setOpenItem] = useState<MenuItem | null>(null);
  const [info, setInfo] = useState<"allergen" | "restaurant" | null>(null);
  const [showTop, setShowTop] = useState(false);

  const barRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLUListElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const lockUntil = useRef(0);

  const q = query.trim().toLowerCase();
  const visible = useMemo(
    () =>
      q
        ? categories.map((c) => ({ ...c, items: c.items.filter((i) => matches(i, q)) })).filter((c) => c.items.length > 0)
        : categories,
    [categories, q],
  );
  const resultCount = visible.reduce((n, c) => n + c.items.length, 0);

  // Scroll-spy: the active tab is the last section whose top has passed under the sticky bar.
  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const st = scrollState();
        setShowTop(st.top > 400);
        if (Date.now() < lockUntil.current) return;
        const barBottom = (barRef.current?.getBoundingClientRect().bottom ?? 0) + 12;
        let current = visible[0]?.id;
        for (const c of visible) {
          const el = document.getElementById(sectionId(c));
          if (el && el.getBoundingClientRect().top <= barBottom) current = c.id;
        }
        // At the bottom of the page the last (short) section can't reach the bar: select it.
        const atBottom = st.height + st.top >= st.full - 4;
        if (atBottom && visible.length > 0) current = visible[visible.length - 1].id;
        if (current) setActive(current);
      });
    };
    onScroll();
    const column = document.getElementById(MENU_SCROLL_ID);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    column?.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      column?.removeEventListener("scroll", onScroll);
    };
  }, [visible]);

  // Keep the active tab visible inside the horizontal strip.
  useEffect(() => {
    const strip = stripRef.current;
    const tab = strip?.querySelector<HTMLElement>(`[data-cat="${active}"]`);
    if (!strip || !tab) return;
    strip.scrollTo({ left: tab.offsetLeft - strip.clientWidth / 2 + tab.offsetWidth / 2, behavior: "smooth" });
  }, [active, searchOpen]);

  const goTo = useCallback((c: Category) => {
    const el = document.getElementById(sectionId(c));
    if (!el) return;
    const barH = barRef.current?.offsetHeight ?? 0;
    const st = scrollState();
    const top = el.getBoundingClientRect().top - st.viewTop + st.top - barH - 4;
    setActive(c.id);
    // Keep the clicked tab highlighted until the (possibly long) smooth scroll ends.
    lockUntil.current = Date.now() + 3000;
    st.target.addEventListener("scrollend", () => (lockUntil.current = 0), { once: true });
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    st.target.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
  }, []);

  const scrollStrip = (dir: 1 | -1) => {
    const strip = stripRef.current;
    if (strip) strip.scrollBy({ left: dir * strip.clientWidth * 0.7, behavior: "smooth" });
  };

  function openSearch() {
    setSearchOpen(true);
    requestAnimationFrame(() => searchRef.current?.focus());
  }
  function closeSearch() {
    setSearchOpen(false);
    setQuery("");
  }

  return (
    <div>
      <ClosedNotice />

      {/* Sticky category bar */}
      <div ref={barRef} className="sticky top-0 z-30 bg-app-bg pt-2 pb-1 lg:pt-0">
        <div className="rounded-b-[20px] bg-white px-3 py-3 lg:rounded-[20px]">
          {searchOpen ? (
            <div className="flex items-center gap-2" role="search">
              <label htmlFor="menu-search" className="sr-only">
                Search the menu
              </label>
              <div className="relative flex-1">
                <input
                  id="menu-search"
                  ref={searchRef}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Escape" && closeSearch()}
                  placeholder="Search dishes"
                  autoComplete="off"
                  className="w-full rounded-full border border-[#d9d9d9] bg-white py-2.5 pr-12 pl-4 text-[17px] outline-none focus:border-app-orange [&::-webkit-search-cancel-button]:hidden"
                />
                <button
                  type="button"
                  onClick={closeSearch}
                  aria-label="Close search"
                  className="absolute top-1/2 right-2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center text-app-orange"
                >
                  <CloseIcon size={22} strokeWidth={2.4} />
                </button>
              </div>
            </div>
          ) : (
            <nav aria-label="Menu categories" className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollStrip(-1)}
                aria-label="Scroll categories left"
                className="hidden h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#9a9a9a] text-[#5a5a5a] md:flex"
              >
                <ChevronLeftIcon size={20} />
              </button>
              <ul ref={stripRef} className="no-scrollbar flex flex-1 gap-1 overflow-x-auto scroll-smooth">
                {categories.map((c) => {
                  const isActive = c.id === active;
                  return (
                    <li key={c.id} className="shrink-0">
                      <button
                        type="button"
                        data-cat={c.id}
                        onClick={() => goTo(c)}
                        aria-current={isActive ? "true" : undefined}
                        className={`cursor-pointer rounded-full px-2.5 py-1 text-[18px] whitespace-nowrap transition-colors md:text-[17px] ${
                          isActive ? "bg-app-gradient text-white" : "text-[#9e9e9e] hover:text-app-ink"
                        }`}
                      >
                        {c.name}
                      </button>
                    </li>
                  );
                })}
              </ul>
              <button
                type="button"
                onClick={() => scrollStrip(1)}
                aria-label="Scroll categories right"
                className="hidden h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#9a9a9a] text-[#5a5a5a] md:flex"
              >
                <ChevronRightIcon size={20} />
              </button>
              <button
                type="button"
                onClick={openSearch}
                aria-label="Search the menu"
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-app-gradient text-white md:h-10 md:w-10"
              >
                <SearchIcon size={20} />
              </button>
            </nav>
          )}
        </div>
      </div>

      {/* Allergen info / restaurant info row */}
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-3 pt-4 pb-1 lg:px-2">
        <button
          type="button"
          onClick={() => setInfo("allergen")}
          className="flex cursor-pointer items-center gap-1.5 text-[13px] text-[#555]"
        >
          <InfoIcon size={18} /> Allergen Info
        </button>
        <span className="order-last w-full text-center md:order-none md:w-auto">
          <OpenBadge />
        </span>
        <button
          type="button"
          onClick={() => setInfo("restaurant")}
          className="flex cursor-pointer items-center gap-1.5 text-[13px] text-[#555]"
        >
          <UtensilsIcon size={18} /> Restaurant Info
        </button>
      </div>

      {q && (
        <p className="px-3 pt-3 text-[14px] text-app-muted lg:px-3" aria-live="polite">
          {resultCount === 0 ? `No dishes match “${query.trim()}”.` : `${resultCount} result${resultCount === 1 ? "" : "s"} for “${query.trim()}”`}
        </p>
      )}

      {visible.map((c) => (
        <section key={c.id} id={sectionId(c)} aria-labelledby={`${sectionId(c)}-h`} className="pt-5">
          <div className="px-3 pb-3">
            <h2 id={`${sectionId(c)}-h`} className="text-[20px] font-bold text-app-ink">
              {c.name}
            </h2>
            {c.description && <p className="mt-2 text-[15px] text-app-text">{c.description}</p>}
          </div>
          <ul className="space-y-2">
            {c.items.map((item) => (
              <ItemCard key={item.id} item={item} onOpen={setOpenItem} />
            ))}
          </ul>
        </section>
      ))}

      {/* Floating back-to-top button, sticks to the bottom of the menu column */}
      <div className="pointer-events-none sticky bottom-[100px] z-20 -mt-14 flex justify-end pr-4 lg:bottom-6">
        <button
          type="button"
          aria-label="Back to top"
          tabIndex={showTop ? 0 : -1}
          onClick={() => scrollState().target.scrollTo({ top: 0, behavior: "smooth" })}
          className={`pointer-events-auto flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-app-gradient text-white shadow-lg transition-opacity ${
            showTop ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        >
          <ArrowUpIcon size={28} strokeWidth={2.2} />
        </button>
      </div>
      <div className="h-6" />

      {openItem && <ItemDialog key={openItem.id} item={openItem} onClose={() => setOpenItem(null)} />}
      {info === "allergen" && <AllergenInfoDialog onClose={() => setInfo(null)} />}
      {info === "restaurant" && <RestaurantInfoDialog onClose={() => setInfo(null)} />}
    </div>
  );
}

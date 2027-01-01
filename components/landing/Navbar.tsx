"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { restaurant } from "@/data/restaurant";
import { MenuIcon } from "@/components/ui/icons";

export const NAV_LINKS = [
  { id: "hero", label: "Home" },
  { id: "about", label: "About" },
  { id: "gallery", label: "Gallery" },
  { id: "reservation", label: "Book a Table" },
  { id: "contact", label: "Contact" },
] as const;

type SectionId = (typeof NAV_LINKS)[number]["id"];

/**
 * Fixed dark navbar (Zouq: Bootstrap navbar-expand-lg, bg-dark).
 * Collapses to a hamburger below 992px. Highlights the section in view.
 */
export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<SectionId>("hero");

  // Scroll-spy, same rule as Zouq's updateActiveLink: last section whose top is above scrollY + 200.
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY + 200;
      let current: SectionId = "hero";
      for (const { id } of NAV_LINKS) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= y) current = id;
      }
      // At the very bottom, the last section wins even if it is short.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) current = "contact";
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Close the mobile menu when growing past the breakpoint.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 992px)");
    const onChange = () => mq.matches && setOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-[997]">
      <nav
        aria-label="Main"
        className="bg-black px-[15px] py-[10px] lg:bg-zq-navbar lg:p-0"
      >
        <div className="flex flex-wrap items-center justify-between lg:container-bs">
          <a href="#hero" className="flex items-center gap-2 py-[5px] text-white" onClick={() => setOpen(false)}>
            <Image
              src={restaurant.images.logo}
              alt=""
              width={40}
              height={40}
              className="h-9 w-9 rounded-full"
            />
            <span className="font-heading text-[30px] leading-none font-bold">{restaurant.shortName}</span>
            <span className="sr-only">– Home</span>
          </a>

          <button
            type="button"
            className="cursor-pointer py-1 pl-3 text-white/50 lg:hidden"
            aria-controls="landing-nav"
            aria-expanded={open}
            aria-label={open ? "Close navigation" : "Open navigation"}
            onClick={() => setOpen((v) => !v)}
          >
            <MenuIcon size={22} />
          </button>

          <div id="landing-nav" className={`${open ? "block" : "hidden"} w-full lg:flex lg:w-auto`}>
            <ul className="flex flex-col pb-[10px] lg:flex-row lg:items-center lg:pb-0">
              {NAV_LINKS.map(({ id, label }) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    className="zq-nav-link"
                    aria-current={active === id ? "true" : undefined}
                    onClick={() => setOpen(false)}
                  >
                    {label}
                  </a>
                </li>
              ))}
              <li className="pt-1 lg:flex lg:items-center lg:pt-0">
                <Link href="/order" className="zq-order-btn">
                  Call to Order
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </nav>
    </header>
  );
}

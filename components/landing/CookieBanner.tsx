"use client";

import { useEffect, useState } from "react";

/** Same key as the Zouq site. */
const KEY = "isCookieAccepted";

export default function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Read storage after mount so the server render matches.
    let accepted = false;
    try {
      accepted = localStorage.getItem(KEY) !== null;
    } catch {
      /* storage blocked: just show the banner */
    }
    if (!accepted) {
      const t = window.setTimeout(() => setVisible(true), 0);
      return () => window.clearTimeout(t);
    }
  }, []);

  if (!visible) return null;

  const accept = () => {
    try {
      localStorage.setItem(KEY, "true");
    } catch {
      /* ignore */
    }
    setVisible(false);
  };

  return (
    <div
      role="region"
      aria-label="Cookie notice"
      className="fixed inset-x-0 bottom-0 z-[999] border border-[#bcbebf] bg-[#d3d3d4] p-4 text-center text-[16px] text-[#141619]"
    >
      <span aria-hidden>🍪</span> This website uses cookies to ensure you get the best experience on our website.{" "}
      <a
        href="https://www.cookiesandyou.com/"
        target="_blank"
        rel="noopener noreferrer"
        className="text-zq-accent hover:text-zq-accent/75"
      >
        Learn more
      </a>{" "}
      <button
        type="button"
        onClick={accept}
        className="cursor-pointer rounded-[0.25rem] border border-zq-accent bg-zq-accent px-2 py-1 text-[14px] text-black transition-colors hover:bg-transparent hover:text-zq-accent"
      >
        I Got It
      </button>
    </div>
  );
}

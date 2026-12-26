"use client";

import { useEffect, useState } from "react";
import { ArrowUpIcon } from "@/components/ui/icons";

/** Gold square back-to-top button, shown after 100px of scroll. */
export default function ScrollTop() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 100);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      type="button"
      aria-label="Back to top"
      tabIndex={show ? 0 : -1}
      aria-hidden={!show}
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className={`fixed right-[15px] bottom-[100px] z-[99999] flex h-10 w-10 cursor-pointer items-center justify-center rounded-[4px] bg-zq-accent text-zq-bg transition-all duration-[400ms] hover:bg-zq-accent/80 ${
        show ? "visible opacity-100" : "invisible opacity-0"
      }`}
    >
      <ArrowUpIcon size={22} strokeWidth={2.2} />
    </button>
  );
}

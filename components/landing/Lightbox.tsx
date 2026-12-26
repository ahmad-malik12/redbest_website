"use client";

import Image from "next/image";
import { useRef } from "react";
import { useDialog } from "@/components/ui/useDialog";
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from "@/components/ui/icons";

type Props = {
  images: readonly { src: string; alt: string }[];
  index: number;
  onIndexChange: (i: number) => void;
  onClose: () => void;
};

/** Full-screen image viewer (GLightbox-like): prev/next, arrow keys, Esc, backdrop click, swipe. */
export default function Lightbox({ images, index, onIndexChange, onClose }: Props) {
  const ref = useDialog<HTMLDivElement>(true, onClose);
  const touchX = useRef<number | null>(null);
  const count = images.length;
  const prev = () => onIndexChange((index - 1 + count) % count);
  const next = () => onIndexChange((index + 1) % count);
  const img = images[index];

  return (
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={`Image ${index + 1} of ${count}: ${img.alt}`}
      tabIndex={-1}
      className="fixed inset-0 z-[100000] flex items-center justify-center bg-black/90 outline-none"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") prev();
        if (e.key === "ArrowRight") next();
      }}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) (dx > 0 ? prev : next)();
        touchX.current = null;
      }}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="absolute top-4 right-4 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-sm bg-black/30 text-white/80 hover:text-white"
      >
        <CloseIcon size={28} />
      </button>
      <button
        type="button"
        onClick={prev}
        aria-label="Previous image"
        className="absolute top-1/2 left-2 z-10 flex h-12 w-12 -translate-y-1/2 cursor-pointer items-center justify-center rounded-sm bg-black/30 text-white/80 hover:text-white md:left-6"
      >
        <ChevronLeftIcon size={30} />
      </button>
      <button
        type="button"
        onClick={next}
        aria-label="Next image"
        className="absolute top-1/2 right-2 z-10 flex h-12 w-12 -translate-y-1/2 cursor-pointer items-center justify-center rounded-sm bg-black/30 text-white/80 hover:text-white md:right-6"
      >
        <ChevronRightIcon size={30} />
      </button>

      <div className="relative h-[min(85vh,90vw)] w-[min(85vh,90vw)]" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <Image key={img.src} src={img.src} alt={img.alt} fill unoptimized loading="eager" className="animate-[zq-fade_.3s_ease] object-contain" />
      </div>
      <p className="sr-only" aria-live="polite">
        Image {index + 1} of {count}
      </p>
    </div>
  );
}

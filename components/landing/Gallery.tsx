"use client";

import Image from "next/image";
import { useState } from "react";
import { restaurant } from "@/data/restaurant";
import Reveal from "./Reveal";
import SectionTitle from "./SectionTitle";
import Lightbox from "./Lightbox";

/** Alt text for /public/images/gallery/1.jpg … 8.jpg, in order. */
const ALTS = [
  "Pepperoni pizza",
  "Chicken in a rich tomato curry, garnished with ginger and coriander",
  "Lamb curry with naan, dips and a sizzling grill platter",
  "Chicken tikka skewers on rice with salad and chilli sauce",
  "Chicken curry in a karahi",
  "Chicken biryani",
  "Biryani and saag",
  "Tandoori chicken on a sizzler with curry and naan",
];

const IMAGES = restaurant.images.gallery.map((src, i) => ({
  src,
  alt: ALTS[i] ?? `${restaurant.name} food photo ${i + 1}`,
}));

export default function Gallery() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section id="gallery" aria-labelledby="gallery-title" className="bg-zq-bg py-[60px]">
      <SectionTitle label="Gallery" title="Our Food" id="gallery-title" />
      <Reveal delay={100} className="px-3">
        <ul className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4">
          {IMAGES.map((img, i) => (
            <li key={img.src} className="overflow-hidden border-r-[3px] border-b-[3px] border-zq-bg">
              <button
                type="button"
                className="group block w-full cursor-zoom-in"
                onClick={() => setOpenIndex(i)}
                aria-label={`Open image ${i + 1} of ${IMAGES.length}`}
              >
                <Image
                  src={img.src}
                  alt={img.alt}
                  width={500}
                  height={500}
                  sizes="(min-width: 992px) 25vw, (min-width: 768px) 33vw, 100vw"
                  className="aspect-square h-auto w-full object-cover transition-transform duration-[400ms] ease-in-out group-hover:scale-110"
                />
              </button>
            </li>
          ))}
        </ul>
      </Reveal>
      {openIndex !== null && (
        <Lightbox images={IMAGES} index={openIndex} onIndexChange={setOpenIndex} onClose={() => setOpenIndex(null)} />
      )}
    </section>
  );
}

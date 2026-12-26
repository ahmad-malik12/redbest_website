import Image from "next/image";
import Link from "next/link";
import { restaurant } from "@/data/restaurant";
import { PhoneIcon } from "@/components/ui/icons";
import Reveal from "./Reveal";

export default function Hero() {
  const { hero, images, appLinks, phone } = restaurant;
  return (
    <section
      id="hero"
      className="relative flex min-h-screen w-full items-center justify-center bg-black py-20 text-[25px] text-white"
    >
      <Reveal effect="fade-in" className="absolute inset-0 z-[1]">
        <Image
          src={images.heroBg}
          alt=""
          fill
          preload
          sizes="100vw"
          className="object-cover"
        />
      </Reveal>
      {/* 50% black overlay */}
      <div className="absolute inset-0 z-[2] bg-black/50" aria-hidden />

      <div className="relative z-[3] flex w-full flex-col items-center px-3 text-center">
        <Image
          src={images.logo}
          alt={`${restaurant.name} logo`}
          width={200}
          height={200}
          loading="eager"
          className="mb-[10px] h-auto w-full max-w-[200px]"
        />
        <Reveal delay={100}>
          <h1 className="m-0 font-heading text-[32px] leading-[1.2] font-bold text-white md:text-[48px]">
            {hero.title}
          </h1>
          <p className="mt-[10px] text-[18px] text-white/80 md:text-[24px]">{hero.subtitle}</p>
          <p className="mt-1 text-[12px] tracking-[1px] text-white/70 uppercase sm:text-[14px] sm:tracking-[1.5px] md:text-[16px]">
            {hero.services}
          </p>
        </Reveal>

        <Reveal delay={300} className="mt-12">
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link href="/order" className="zq-order-btn">
              Order Online
            </Link>
            <a
              href={`tel:${phone.tel}`}
              className="inline-flex items-center gap-2 rounded-[15px] border-2 border-white/80 px-5 py-2 font-bold text-white transition-colors hover:bg-white hover:text-zq-order"
            >
              <PhoneIcon size={22} />
              Call to Order
            </a>
          </div>
          <div className="mt-6 flex justify-center">
            <a href={appLinks.ios} aria-label="Download on the App Store">
              <Image
                src={images.appStoreBadge}
                alt="Download on the App Store"
                width={205}
                height={67}
                className="h-auto w-[200px] max-w-[46vw] p-[10px]"
              />
            </a>
            <a href={appLinks.android} aria-label="Get it on Google Play">
              <Image
                src={images.googlePlayBadge}
                alt="Get it on Google Play"
                width={205}
                height={67}
                className="h-auto w-[200px] max-w-[46vw] p-[10px]"
              />
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

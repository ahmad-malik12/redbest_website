import Image from "next/image";
import { Fragment } from "react";
import { restaurant } from "@/data/restaurant";
import Reveal from "./Reveal";

/** Renders `**bold**` segments. */
function RichText({ text }: { text: string }) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") ? (
      <strong key={i} className="font-bold">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

export default function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="bg-zq-about py-20">
      <Reveal delay={100} className="container-bs">
        <div className="flex flex-col gap-6 lg:flex-row lg:gap-0">
          <div className="lg:order-2 lg:w-1/2 lg:px-3">
            <Image
              src={restaurant.images.about}
              alt={`The ${restaurant.name} shopfront on Main Street, Clondalkin`}
              width={500}
              height={500}
              sizes="(min-width: 992px) 500px, 100vw"
              className="h-auto max-w-full border-[6px] border-white/[0.14] transition-transform duration-300 hover:scale-[1.03]"
            />
          </div>
          <div className="lg:order-1 lg:w-1/2 lg:px-3">
            <h2 id="about-title" className="mb-2 text-[2rem] font-bold">
              About Us
            </h2>
            <p className="mt-5 text-[1.2rem] text-[#efefef]">
              {restaurant.about.map((para, i) => (
                <Fragment key={i}>
                  {i > 0 && <br />}
                  <RichText text={para} />
                </Fragment>
              ))}
            </p>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

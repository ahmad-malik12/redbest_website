import { restaurant } from "@/data/restaurant";
import { MailIcon, PhoneIcon } from "@/components/ui/icons";
import Reveal from "./Reveal";
import SectionTitle from "./SectionTitle";

/**
 * Not on the Zouq site: added at the client's request.
 * Built from Zouq's own building blocks (section title, info items, outline button).
 */
export default function Reservation() {
  const { phone, email, reservation } = restaurant;
  const mailto = `mailto:${email}?subject=${encodeURIComponent(reservation.emailSubject)}`;

  return (
    <section id="reservation" aria-labelledby="reservation-title" className="bg-zq-bg py-[60px]">
      <SectionTitle label="Reservation" title="Book a Table" id="reservation-title" />
      <div className="container-bs">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-center lg:gap-0">
          <Reveal delay={100} className="lg:w-7/12 lg:pr-12">
            <p className="text-[1.2rem] text-[#efefef]">{reservation.text}</p>
            <p className="mt-4 text-[14px]">
              Dine-in, collection and delivery available. See our{" "}
              <a href="#contact" className="text-zq-accent hover:text-zq-accent/75">
                opening hours
              </a>
              .
            </p>
          </Reveal>

          <Reveal delay={200} className="flex flex-col gap-4 sm:flex-row lg:w-5/12 lg:flex-col lg:pl-3">
            <a
              href={`tel:${phone.tel}`}
              className="group flex items-center gap-4 border border-zq-accent/30 p-4 transition-colors hover:border-zq-accent sm:flex-1"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] bg-zq-accent text-zq-bg">
                <PhoneIcon size={20} />
              </span>
              <span>
                <span className="block font-heading text-[18px] font-bold text-white">Book by Phone</span>
                <span className="block text-[14px] text-zq-accent">{phone.display}</span>
              </span>
            </a>
            <a
              href={mailto}
              className="group flex items-center gap-4 border border-zq-accent/30 p-4 transition-colors hover:border-zq-accent sm:flex-1"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] bg-zq-accent text-zq-bg">
                <MailIcon size={20} />
              </span>
              <span className="min-w-0">
                <span className="block font-heading text-[18px] font-bold text-white">Book by Email</span>
                <span className="block truncate text-[14px] text-zq-accent">{email}</span>
              </span>
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

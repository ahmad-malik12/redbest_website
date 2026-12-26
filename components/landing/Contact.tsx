import type { ReactNode } from "react";
import { restaurant, type OpeningPeriod } from "@/data/restaurant";
import { ClockIcon, MailIcon, MapPinIcon, PhoneIcon } from "@/components/ui/icons";
import ContactForm from "./ContactForm";
import Reveal from "./Reveal";
import SectionTitle from "./SectionTitle";

function InfoItem({ icon, title, delay, children }: { icon: ReactNode; title: string; delay: number; children: ReactNode }) {
  return (
    <Reveal delay={delay} className="flex">
      <span
        className="mr-[15px] flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] bg-zq-accent text-zq-bg"
        aria-hidden
      >
        {icon}
      </span>
      <div>
        <h3 className="mb-[5px] text-[18px] font-bold">{title}</h3>
        <div className="text-[14px]">{children}</div>
      </div>
    </Reveal>
  );
}

function Hours({ title, periods }: { title: string; periods: readonly OpeningPeriod[] }) {
  return (
    <>
      <b className="font-bold">{title}</b>
      {periods.map((p) => (
        <span key={p.label} className="block">
          {p.label} {p.open}-{p.close}
        </span>
      ))}
    </>
  );
}

export default function Contact() {
  const { address, hours, phone, email, mapEmbedUrl, name } = restaurant;
  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="border-b border-zq-accent/10 bg-zq-section pt-[60px]"
    >
      <SectionTitle label="Contact" title="We'd love to hear from you" id="contact-title" />

      <div className="container-bs">
        <div className="flex flex-col gap-6 lg:flex-row lg:gap-0">
          <div className="flex flex-col gap-10 lg:w-1/3 lg:pr-3">
            <InfoItem icon={<MapPinIcon />} title="Location" delay={300}>
              <p>{address.full}</p>
            </InfoItem>
            <InfoItem icon={<ClockIcon />} title="Open Hours" delay={400}>
              <p>
                <Hours title="Collection" periods={hours.collection} />
                <Hours title="Delivery" periods={hours.delivery} />
              </p>
            </InfoItem>
            <InfoItem icon={<PhoneIcon />} title="Call Us" delay={450}>
              <p>
                <a href={`tel:${phone.tel}`} className="text-zq-accent hover:text-zq-accent/75">
                  {phone.display}
                </a>
              </p>
            </InfoItem>
            <InfoItem icon={<MailIcon />} title="Email Us" delay={500}>
              <p>
                <a href={`mailto:${email}`} className="break-all text-zq-accent hover:text-zq-accent/75">
                  {email}
                </a>
              </p>
            </InfoItem>
          </div>

          <Reveal delay={200} className="mt-6 lg:mt-0 lg:w-2/3 lg:pl-3">
            <ContactForm />
          </Reveal>
        </div>
      </div>

      <Reveal delay={200} className="mt-12">
        <iframe
          src={mapEmbedUrl}
          title={`Map showing ${name}, ${address.full}`}
          width="100%"
          height="450"
          className="block border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </Reveal>
    </section>
  );
}

"use client";

import { useId } from "react";
import { restaurant, type OpeningPeriod } from "@/data/restaurant";
import { ALLERGENS } from "@/lib/allergens";
import { formatPrice } from "@/lib/pricing";
import Dialog from "@/components/ui/Dialog";
import { CloseIcon } from "@/components/ui/icons";
import { AllergenChip } from "./AllergenIcon";

function Shell({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const id = useId();
  return (
    <Dialog open onClose={onClose} labelledBy={id}>
      <div className="flex items-center justify-between border-b border-app-line px-6 py-4">
        <h2 id={id} className="text-[20px] font-bold text-app-ink">
          {title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-app-orange hover:bg-app-panel"
        >
          <CloseIcon size={22} strokeWidth={2.4} />
        </button>
      </div>
      <div className="overflow-y-auto px-6 py-5 pb-8 text-[15px] leading-relaxed">{children}</div>
    </Dialog>
  );
}

export function AllergenInfoDialog({ onClose }: { onClose: () => void }) {
  return (
    <Shell title="Allergen Info" onClose={onClose}>
      <p>
        Allergens are shown on each dish and listed in full when you open it. If you have a food allergy or intolerance,
        please call us on{" "}
        <a href={`tel:${restaurant.phone.tel}`} className="font-bold text-app-orange">
          {restaurant.phone.display}
        </a>{" "}
        before ordering.
      </p>
      <h3 className="mt-5 mb-3 font-bold text-app-ink">Allergen key</h3>
      <div className="flex flex-wrap gap-2">
        {Object.keys(ALLERGENS).map((a) => (
          <AllergenChip key={a} name={a} />
        ))}
      </div>
      <p className="mt-5 text-[13px] text-app-muted">
        Our kitchen handles all of these allergens, so we cannot guarantee any dish is completely free from them.
      </p>
    </Shell>
  );
}

function HoursTable({ title, periods }: { title: string; periods: readonly OpeningPeriod[] }) {
  return (
    <div className="mt-2">
      <p className="font-bold text-app-ink">{title}</p>
      <dl>
        {periods.map((p) => (
          <div key={p.label} className="flex justify-between">
            <dt>{p.label}</dt>
            <dd>
              {p.open}-{p.close}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function RestaurantInfoDialog({ onClose }: { onClose: () => void }) {
  const r = restaurant;
  return (
    <Shell title="Restaurant Info" onClose={onClose}>
      <p className="text-[18px] font-bold text-app-ink">{r.name}</p>
      <p>{r.address.full}</p>
      <p className="mt-2">
        Phone:{" "}
        <a href={`tel:${r.phone.tel}`} className="font-bold text-app-orange">
          {r.phone.display}
        </a>
      </p>
      <p>
        Email:{" "}
        <a href={`mailto:${r.email}`} className="text-app-orange">
          {r.email}
        </a>
      </p>
      <h3 className="mt-5 font-bold text-app-ink">Opening hours</h3>
      <HoursTable title="Collection" periods={r.hours.collection} />
      <HoursTable title="Delivery" periods={r.hours.delivery} />
      <h3 className="mt-5 font-bold text-app-ink">Ordering</h3>
      <p>Minimum order: {formatPrice(r.ordering.minimumOrderCents)}</p>
      <p>Collection, delivery and dine in available.</p>
    </Shell>
  );
}

import type { MenuItem } from "@/lib/menu-types";
import { formatPrice, hasPricedOptions } from "@/lib/pricing";
import { AllergenIcon } from "./AllergenIcon";

/** White menu card: name, description, allergen icons, price. Opens the item popup. */
export default function ItemCard({ item, onOpen }: { item: MenuItem; onOpen: (item: MenuItem) => void }) {
  return (
    <li>
      <button
        type="button"
        onClick={() => onOpen(item)}
        className="block w-full cursor-pointer rounded-[10px] bg-white px-6 pt-6 pb-5 text-left transition-shadow hover:shadow-[0_2px_10px_rgb(0_0_0/0.06)]"
      >
        <span className="block text-[20px] font-bold text-app-text">{item.name}</span>
        {item.description ? (
          <span className="mt-7 block text-[15px] leading-relaxed text-app-text">{item.description}</span>
        ) : (
          <span className="mt-7 block" aria-hidden />
        )}
        {item.allergens.length > 0 && (
          <span className="mt-5 flex gap-1.5">
            <span className="sr-only">Contains:</span>
            {item.allergens.map((a) => (
              <AllergenIcon key={a} name={a} />
            ))}
          </span>
        )}
        <span className="mt-5 block text-[17px] font-bold text-app-price">
          {hasPricedOptions(item) ? "From " : ""}
          {formatPrice(item.price)}
        </span>
      </button>
    </li>
  );
}

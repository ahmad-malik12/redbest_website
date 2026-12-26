import Image from "next/image";
import { allergenInfo } from "@/lib/allergens";

/** Round allergen icon (item cards). Placeholder circle until the SVGs are supplied. */
export function AllergenIcon({ name, size = 20 }: { name: string; size?: number }) {
  const info = allergenInfo(name);
  if (info.icon) {
    return <Image src={info.icon} alt={info.label} title={info.label} width={size} height={size} className="rounded-full" />;
  }
  return (
    <span
      role="img"
      aria-label={info.label}
      title={info.label}
      className="inline-flex shrink-0 items-center justify-center rounded-full font-bold text-white uppercase"
      style={{ width: size, height: size, backgroundColor: info.color, fontSize: size * 0.5 }}
    >
      {info.label.charAt(0)}
    </span>
  );
}

/** Chip with icon + name (item popup, "Dietary & Allergy Information"). */
export function AllergenChip({ name }: { name: string }) {
  const info = allergenInfo(name);
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-[6px] py-1 pr-2.5 pl-1 text-[15px]"
      style={{ backgroundColor: info.chipBg, color: info.color }}
    >
      <AllergenIcon name={name} size={24} />
      <span aria-hidden>{info.label}</span>
    </span>
  );
}

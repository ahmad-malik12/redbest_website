"use client";

import { MinusIcon, PlusIcon } from "./icons";

type Props = {
  value: number;
  onDecrement: () => void;
  onIncrement: () => void;
  canDecrement?: boolean;
  canIncrement?: boolean;
  /** What is being counted, for screen readers, e.g. "Pepperoni". */
  label: string;
  size?: "sm" | "md";
  /** "pill": grey pill (popup footer). "round": white circles (cart line). "plain": inline (option rows). */
  look?: "pill" | "round" | "plain";
};

/** − 1 + quantity control used in the popup, cart and option rows. */
export default function Stepper({
  value,
  onDecrement,
  onIncrement,
  canDecrement = true,
  canIncrement = true,
  label,
  size = "md",
  look = "pill",
}: Props) {
  const btn =
    look === "round"
      ? "h-9 w-9 rounded-full bg-white shadow-[0_1px_3px_rgb(0_0_0/0.12)]"
      : look === "plain"
        ? "h-7 w-7 rounded-full bg-white"
        : size === "sm"
          ? "h-8 w-8 rounded-full"
          : "h-10 w-10 rounded-full";
  const wrap = look === "pill" ? "rounded-[12px] bg-app-panel px-1" : "";
  return (
    <div className={`inline-flex items-center gap-1 ${wrap}`} role="group" aria-label={`${label} quantity`}>
      <button
        type="button"
        className={`${btn} flex cursor-pointer items-center justify-center text-app-text disabled:cursor-not-allowed disabled:text-[#c9c9c9]`}
        onClick={onDecrement}
        disabled={!canDecrement}
        aria-label={`Decrease ${label}`}
      >
        <MinusIcon size={look === "plain" ? 16 : 20} />
      </button>
      <span
        className={`min-w-6 text-center tabular-nums ${look === "plain" ? "text-[16px] text-app-muted" : "text-[20px]"}`}
        aria-live="polite"
      >
        {value}
      </span>
      <button
        type="button"
        className={`${btn} flex cursor-pointer items-center justify-center text-app-text disabled:cursor-not-allowed disabled:text-[#c9c9c9]`}
        onClick={onIncrement}
        disabled={!canIncrement}
        aria-label={`Increase ${label}`}
      >
        <PlusIcon size={look === "plain" ? 16 : 20} />
      </button>
    </div>
  );
}

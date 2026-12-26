"use client";

import { useId, useRef, useState } from "react";
import type { MenuItem, OptionGroup } from "@/lib/menu-types";
import {
  buildCartLine,
  canIncrement,
  changeSelection,
  formatOptionPrice,
  formatPrice,
  groupCount,
  groupHint,
  hasPricedOptions,
  optionQuantity,
  unitPrice,
  validateSelections,
  type Selections,
} from "@/lib/pricing";
import { useCart } from "@/lib/cart";
import Dialog from "@/components/ui/Dialog";
import Stepper from "@/components/ui/Stepper";
import { useToast } from "@/components/ui/Toast";
import { CheckIcon, CloseIcon } from "@/components/ui/icons";
import { AllergenChip } from "./AllergenIcon";

type Props = { item: MenuItem; onClose: () => void };

function GroupPanel({
  group,
  selections,
  onChange,
  invalid,
}: {
  group: OptionGroup;
  selections: Selections;
  onChange: (next: Selections) => void;
  invalid: boolean;
}) {
  const titleId = useId();
  const hint = groupHint(group);
  const count = groupCount(selections, group.id);
  const stepper = group.type === "multiple" && group.maxEach > 1;
  const checkbox = group.type === "multiple" && group.maxEach === 1;

  return (
    <fieldset
      id={`group-${group.id}`}
      aria-labelledby={titleId}
      aria-invalid={invalid || undefined}
      className={`mb-3 rounded-[16px] border-[1.5px] bg-app-panel px-5 pt-6 pb-4 transition-colors ${
        invalid ? "border-app-orange" : "border-transparent"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <span id={titleId} className="text-[17px] text-app-text">
          {group.name}
        </span>
        <span className="shrink-0 text-[17px] text-app-orange">{group.required ? "Required" : "Optional"}</span>
      </div>
      {hint && (
        <p className="mt-1 text-[12px] text-app-faint">
          {hint}
          {group.type === "multiple" && <span className="sr-only"> ({count} selected)</span>}
        </p>
      )}

      <div role={group.type === "single" ? "radiogroup" : "group"} aria-labelledby={titleId} className="mt-3 space-y-1">
        {group.options.map((o) => {
          const q = optionQuantity(selections, group.id, o.id);
          const price = <span className="ml-auto shrink-0 pl-3 text-[13px] text-app-faint">{formatOptionPrice(o.price)}</span>;

          if (stepper) {
            return (
              <div key={o.id} className="flex min-h-9 items-center gap-2">
                <Stepper
                  look="plain"
                  label={o.name}
                  value={q}
                  canDecrement={q > 0}
                  canIncrement={canIncrement(group, selections, o.id)}
                  onDecrement={() => onChange(changeSelection(group, selections, o.id, -1))}
                  onIncrement={() => onChange(changeSelection(group, selections, o.id, 1))}
                />
                <span className="text-[15px] text-app-text">{o.name}</span>
                {price}
              </div>
            );
          }

          const checked = q > 0;
          const disabled = checkbox && !checked && !canIncrement(group, selections, o.id);
          return (
            <label
              key={o.id}
              className={`flex min-h-8 cursor-pointer items-center gap-2.5 ${disabled ? "cursor-not-allowed opacity-50" : ""}`}
            >
              <input
                type={checkbox ? "checkbox" : "radio"}
                name={group.id}
                checked={checked}
                disabled={disabled}
                onChange={() => onChange(changeSelection(group, selections, o.id, checked ? -1 : 1))}
                onClick={() => {
                  // Let shoppers un-pick an optional single choice by clicking it again.
                  if (!checkbox && checked && !group.required) onChange(changeSelection(group, selections, o.id, 1));
                }}
                className="peer sr-only"
              />
              <span
                aria-hidden
                className={`flex h-[20px] w-[20px] shrink-0 items-center justify-center border-2 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-app-orange ${
                  checkbox ? "rounded-[4px]" : "rounded-full"
                } ${checked ? "border-app-orange" : "border-app-text"} ${checkbox && checked ? "bg-app-orange text-white" : ""}`}
              >
                {checked && !checkbox && <span className="h-[10px] w-[10px] rounded-full bg-app-orange" />}
                {checked && checkbox && <CheckIcon size={14} />}
              </span>
              <span className={`text-[15px] ${checked ? "text-app-text" : "text-app-text"}`}>{o.name}</span>
              <span className={`ml-auto shrink-0 pl-3 text-[13px] ${checked ? "text-app-text" : "text-app-faint"}`}>
                {formatOptionPrice(o.price)}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export default function ItemDialog({ item, onClose }: Props) {
  const { add } = useCart();
  const toast = useToast();
  const titleId = useId();
  const bodyRef = useRef<HTMLDivElement>(null);
  const [selections, setSelections] = useState<Selections>({});
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [invalidGroup, setInvalidGroup] = useState<string | null>(null);

  const unit = unitPrice(item, selections);
  const longDescription = item.description.length > 70;
  const displayPrice = `${hasPricedOptions(item) ? "From " : ""}${formatPrice(item.price)}`;

  function onAdd() {
    const error = validateSelections(item, selections);
    if (error) {
      setInvalidGroup(error.groupId);
      toast(error.message);
      bodyRef.current?.querySelector(`#group-${CSS.escape(error.groupId)}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    add(buildCartLine(item, selections, quantity, note));
    toast(`${quantity} × ${item.name} added to cart`, "success");
    onClose();
  }

  return (
    <Dialog open onClose={onClose} labelledBy={titleId}>
      {/* drag handle (mobile sheet) */}
      <div className="flex justify-center bg-white pt-4 pb-6 md:hidden" aria-hidden>
        <span className="h-[5px] w-16 rounded-full bg-app-text" />
      </div>

      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="absolute top-3 right-3 z-10 hidden h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white text-app-orange shadow-sm md:flex"
      >
        <CloseIcon size={22} strokeWidth={2.4} />
      </button>

      <div ref={bodyRef} className="flex-1 overflow-y-auto overscroll-contain">
        {/* header */}
        <div className="border-b border-[#cfcfcf] bg-app-panel px-6 pt-6 pb-6 md:pt-7">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between md:pr-10">
            <div className="min-w-0">
              <h2 id={titleId} className="text-[22px] font-bold text-app-text md:text-[20px]">
                {item.name}
              </h2>
              {item.description && (
                <p className="mt-3 text-[16px] text-app-text md:text-[15px]">
                  {longDescription && !expanded ? `${item.description.slice(0, 50).trimEnd()}...` : item.description}{" "}
                  {longDescription && (
                    <button
                      type="button"
                      onClick={() => setExpanded((v) => !v)}
                      className="cursor-pointer text-[14px] font-bold text-app-orange md:text-[13px]"
                      aria-expanded={expanded}
                    >
                      {expanded ? "Show less" : "Show more"}
                    </button>
                  )}
                </p>
              )}
            </div>
            <p className="shrink-0 text-[22px] font-bold text-app-price md:mt-3 md:text-[17px]">{displayPrice}</p>
          </div>
        </div>

        <div className="px-6 pt-6 pb-4">
          {item.allergens.length > 0 && (
            <div className="mb-6">
              <h3 className="text-[17px] font-bold text-app-text">Dietary &amp; Allergy Information</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {item.allergens.map((a) => (
                  <AllergenChip key={a} name={a} />
                ))}
              </div>
            </div>
          )}

          {item.optionGroups.map((g) => (
            <GroupPanel
              key={g.id}
              group={g}
              selections={selections}
              invalid={invalidGroup === g.id}
              onChange={(next) => {
                setSelections(next);
                if (invalidGroup === g.id) setInvalidGroup(null);
              }}
            />
          ))}

          <div className="rounded-[16px] bg-app-panel px-5 pt-5 pb-4">
            <label htmlFor={`${titleId}-note`} className="text-[17px] text-app-text">
              Special instructions <span className="text-[14px] text-app-faint">(optional)</span>
            </label>
            <textarea
              id={`${titleId}-note`}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={200}
              rows={2}
              placeholder="e.g. no onions, extra crispy"
              className="app-input mt-3 resize-none text-[15px]"
            />
          </div>
        </div>
      </div>

      {/* footer */}
      <div className="flex items-center gap-3 bg-white px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] md:px-4 md:pb-4">
        <Stepper
          label={item.name}
          value={quantity}
          canDecrement={quantity > 1}
          canIncrement={quantity < 99}
          onDecrement={() => setQuantity((q) => q - 1)}
          onIncrement={() => setQuantity((q) => q + 1)}
        />
        <button type="button" onClick={onAdd} className="app-btn h-[50px] flex-1 justify-between rounded-[18px] px-0 text-[17px]">
          <span className="flex-1 text-center">Add to Cart</span>
          <span className="pr-8">{formatPrice(unit * quantity)}</span>
        </button>
      </div>
    </Dialog>
  );
}

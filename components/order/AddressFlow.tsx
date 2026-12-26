"use client";

import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent } from "react";
import type { Address } from "@/lib/account";
import {
  EIRCODE_RE,
  addressFromSearch,
  addressSearchStore,
  addressStepStore,
  currentPosition,
  orderModeStore,
  reverseGeocode,
} from "@/lib/order-mode";
import { useStore } from "@/lib/persistent-store";
import { useDismissToast, useToast } from "@/components/ui/Toast";
import { StartCard, StartLogo } from "./StartView";

/** Filled orange map pin, as in the app's search box. */
function PinIcon() {
  return (
    <svg width="22" height="28" viewBox="0 0 22 28" aria-hidden>
      <path d="M11 0C4.9 0 0 4.9 0 11c0 8 11 17 11 17s11-9 11-17C22 4.9 17.1 0 11 0Z" fill="#f4852d" />
      <circle cx="11" cy="11" r="4" fill="#fff" />
    </svg>
  );
}

/** Delivery step 1: "Please Enter your address". */
function SearchStep({ onNext }: { onNext: (text: string) => void }) {
  const toast = useToast();
  const dismissToast = useDismissToast();
  const text = useStore(addressSearchStore);
  const id = useId();
  const [locating, setLocating] = useState(false);

  /** Pin button: fill the search box with the user's current address. */
  async function locateMe() {
    if (locating) return;
    setLocating(true);
    dismissToast();
    try {
      const pos = await currentPosition();
      const found = await reverseGeocode(pos.coords.latitude, pos.coords.longitude);
      addressSearchStore.set(found);
      document.getElementById(id)?.focus();
    } catch (err) {
      const geo = err as GeolocationPositionError;
      if (geo?.code === 1) toast("Location access was blocked. Please allow it in your browser or type your address.");
      else if (geo?.code === 2 || geo?.code === 3) toast("Couldn't find your location. Please type your address.");
      else if (err instanceof Error && err.message === "unsupported") toast("Your browser can't share your location. Please type your address.");
      else toast("Couldn't look up your address. Please type it instead.");
    } finally {
      setLocating(false);
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (text.trim().length < 3) {
      toast("Please enter your address");
      document.getElementById(id)?.focus();
      return;
    }
    dismissToast();
    onNext(text.trim());
  }

  return (
    <StartCard wide>
      <StartLogo />
      <form noValidate onSubmit={submit} className="mx-auto max-w-[441px]">
        <h1 className="mt-10 text-center text-[21px] text-app-orange">Please Enter your address</h1>
        <p className="mt-5 text-center text-[17px] leading-snug text-app-text">
          Please Enter your address
          <br />
          for delivery
        </p>
        <label htmlFor={id} className="sr-only">
          Search location
        </label>
        <div className="relative mt-7">
          <input
            id={id}
            type="text"
            autoComplete="street-address"
            placeholder={locating ? "Finding your location..." : "Search Location..."}
            value={text}
            onChange={(e) => addressSearchStore.set(e.target.value)}
            className="h-[48px] w-full rounded-[8px] border border-[#d6d6d6] bg-white pr-14 pl-4 text-[16px] text-app-text outline-none placeholder:text-[#8a8a8a] focus:border-app-orange"
          />
          <button
            type="button"
            onClick={locateMe}
            disabled={locating}
            aria-label={locating ? "Finding your location" : "Use my current location"}
            title="Use my current location"
            className="absolute top-1/2 right-1.5 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full hover:bg-[#fff3ea] disabled:cursor-wait"
          >
            <span className={locating ? "animate-bounce" : undefined}>
              <PinIcon />
            </span>
          </button>
        </div>
        <button type="submit" className="app-btn mt-12 h-[42px] w-full text-[17px] font-normal">
          Next
        </button>
      </form>
    </StartCard>
  );
}

type Field = "line2" | "line1" | "town" | "eircode";
type Errors = Partial<Record<Field, string>>;

function validate(a: Address): Errors {
  const e: Errors = {};
  if (!a.line2.trim()) e.line2 = "Please enter your house, building or apartment number";
  if (!a.line1.trim()) e.line1 = "Please enter your street name";
  if (!a.town.trim()) e.town = "Please enter your city or town";
  if (!a.eircode.trim()) e.eircode = "Please enter your postcode";
  else if (!EIRCODE_RE.test(a.eircode.trim())) e.eircode = "Enter a valid Eircode, e.g. D22 X2Y3";
  return e;
}

function CountedField({
  id,
  label,
  required,
  value,
  onChange,
  max,
  placeholder,
  error,
  multiline,
  autoComplete,
}: {
  id: string;
  label: string;
  required?: boolean;
  value: string;
  onChange: (v: string) => void;
  max: number;
  placeholder: string;
  error?: string;
  multiline?: boolean;
  autoComplete?: string;
}) {
  const cls = `w-full rounded-[4px] border bg-white px-6 text-[17px] text-app-text outline-none placeholder:text-[15px] placeholder:text-[#777] focus:border-app-orange ${
    error ? "border-app-error" : "border-[#cfcfcf]"
  }`;
  const describedBy = `${id}-count${error ? ` ${id}-err` : ""}`;
  return (
    <div className="mt-5 first:mt-0">
      <label htmlFor={id} className="block text-[17px] text-[#333] md:text-[18px]">
        {label}
        {required && (
          <span aria-hidden className="text-[#e5412d]">
            *
          </span>
        )}
      </label>
      {multiline ? (
        <textarea
          id={id}
          rows={3}
          maxLength={max}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-describedby={describedBy}
          className={`${cls} block resize-none py-4`}
        />
      ) : (
        <input
          id={id}
          type="text"
          maxLength={max}
          placeholder={placeholder}
          value={value}
          required={required}
          autoComplete={autoComplete}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`${cls} h-[43px]`}
        />
      )}
      <div className="mt-1 flex items-start justify-between gap-4 pr-6 md:pr-[42px]">
        <p id={`${id}-err`} className="text-[13px] text-app-error">
          {error}
        </p>
        <p id={`${id}-count`} className="shrink-0 text-[14px] text-[#333]">
          <span className="sr-only">Characters used: </span>
          {value.length}/{max}
        </p>
      </div>
    </div>
  );
}

/** Delivery step 2: the address form, pre-filled from what was typed in step 1. */
function DetailsStep({ initial }: { initial: Address }) {
  const router = useRouter();
  const toast = useToast();
  const uid = useId();
  const [address, setAddress] = useState<Address>(initial);
  const [submitted, setSubmitted] = useState(false);

  const errors = submitted ? validate(address) : {};
  const set = (k: keyof Address) => (v: string) => setAddress((a) => ({ ...a, [k]: k === "eircode" ? v.toUpperCase() : v }));

  function confirm(e: FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    const found = validate(address);
    const first = (["line2", "line1", "town", "eircode"] as Field[]).find((f) => found[f]);
    if (first) {
      toast(found[first]!);
      document.getElementById(`${uid}-${first}`)?.focus();
      return;
    }
    const clean: Address = {
      line1: address.line1.trim(),
      line2: address.line2.trim(),
      town: address.town.trim(),
      eircode: address.eircode.trim(),
      instructions: address.instructions.trim(),
    };
    orderModeStore.set({ type: "delivery", address: clean });
    router.push("/order/menu");
  }

  return (
    <StartCard wide>
      <h1 className="sr-only">Delivery address</h1>
      <form noValidate onSubmit={confirm} className="pt-2 md:px-[17px]">
        <CountedField id={`${uid}-line2`} label="House / Building / Apartment number" required max={75} placeholder="House / Building / Apartment number" value={address.line2} onChange={set("line2")} error={errors.line2} autoComplete="address-line2" />
        <CountedField id={`${uid}-line1`} label="Street name" required max={75} placeholder="Street name" value={address.line1} onChange={set("line1")} error={errors.line1} autoComplete="address-line1" />
        <CountedField id={`${uid}-town`} label="City / Town" required max={75} placeholder="City / Town" value={address.town} onChange={set("town")} error={errors.town} autoComplete="address-level2" />
        <CountedField id={`${uid}-eircode`} label="Postcode" required max={8} placeholder="Write something..." value={address.eircode} onChange={set("eircode")} error={errors.eircode} autoComplete="postal-code" />
        <CountedField id={`${uid}-instr`} label="Delivery instructions(optional)" multiline max={200} placeholder="Any special notes for our delivery driver" value={address.instructions} onChange={set("instructions")} />
        <button type="submit" className="app-btn mx-auto mt-6 flex h-[42px] w-full max-w-[441px] text-[17px] font-normal">
          Confirm
        </button>
      </form>
    </StartCard>
  );
}

/** /order/select-address: search box, then the address form. Frontend only, no address lookup. */
export default function AddressFlow() {
  const initial = useStore(addressStepStore);
  return (
    <main className="pb-10">
      {initial ? <DetailsStep initial={initial} /> : <SearchStep onNext={(t) => addressStepStore.set(addressFromSearch(t))} />}
    </main>
  );
}

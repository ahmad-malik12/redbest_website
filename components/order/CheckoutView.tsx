"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { restaurant, type ServiceType } from "@/data/restaurant";
import { useCart } from "@/lib/cart";
import {
  afterLoginStore,
  formatPhone,
  lastOrderStore,
  makeOrderNumber,
  normaliseIrishMobile,
  ordersStore,
  useUser,
  userStore,
  type Address,
  type Order,
  type PaymentMethod,
} from "@/lib/account";
import { currentInterval, formatDateTime, timeSlots } from "@/lib/hours";
import { useHydrated } from "@/lib/persistent-store";
import {
  amountToMinimum,
  describeOptions,
  formatPrice,
  lineTotal,
  meetsMinimum,
  orderTotals,
} from "@/lib/pricing";
import { useNow } from "@/lib/use-now";
import { orderModeStore, useOrderMode } from "@/lib/order-mode";
import { useToast } from "@/components/ui/Toast";
import PageHeader from "./PageHeader";

const TYPES: { value: ServiceType; label: string }[] = [
  { value: "collection", label: "Collection" },
  { value: "delivery", label: "Delivery" },
  { value: "dine-in", label: "Dine in" },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Irish Eircode, e.g. D22 X2Y3 (optional field, checked only if filled in).
const EIRCODE_RE = /^(?:[AC-FHKNPRTV-Y]\d{2}|D6W)\s?[0-9AC-FHKNPRTV-Y]{4}$/i;

type Field = "name" | "phone" | "email" | "line1" | "town" | "eircode" | "slot";
type Errors = Partial<Record<Field, string>>;

function Section({ title, children, id }: { title: string; children: ReactNode; id?: string }) {
  return (
    <section aria-labelledby={id} className="app-card mb-3 px-5 py-5">
      <h2 id={id} className="mb-4 text-[18px] font-bold text-app-ink">
        {title}
      </h2>
      {children}
    </section>
  );
}

function TextField({
  id,
  label,
  error,
  optional,
  ...input
}: React.InputHTMLAttributes<HTMLInputElement> & { id: string; label: string; error?: string; optional?: boolean }) {
  return (
    <div>
      <label htmlFor={id} className="app-label">
        {label} {optional && <span className="text-app-faint">(optional)</span>}
      </label>
      <input
        id={id}
        className="app-input"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-err` : undefined}
        {...input}
      />
      {error && (
        <p id={`${id}-err`} className="mt-1 text-[13px] text-app-error">
          {error}
        </p>
      )}
    </div>
  );
}

function ChoiceCard({
  name,
  value,
  checked,
  onChange,
  disabled,
  title,
  subtitle,
}: {
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
  disabled?: boolean;
  title: string;
  subtitle?: ReactNode;
}) {
  return (
    <label
      className={`flex cursor-pointer items-start gap-3 rounded-[12px] border-[1.5px] px-4 py-3 ${
        checked ? "border-app-orange bg-[#fff7f1]" : "border-[#e2e2e2] bg-white"
      } ${disabled ? "cursor-not-allowed opacity-50" : ""}`}
    >
      <input type="radio" name={name} value={value} checked={checked} onChange={onChange} disabled={disabled} className="peer sr-only" />
      <span
        aria-hidden
        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-app-orange ${
          checked ? "border-app-orange" : "border-app-text"
        }`}
      >
        {checked && <span className="h-2.5 w-2.5 rounded-full bg-app-orange" />}
      </span>
      <span>
        <span className="block text-[16px] text-app-text">{title}</span>
        {subtitle && <span className="mt-0.5 block text-[13px] text-app-muted">{subtitle}</span>}
      </span>
    </label>
  );
}

export default function CheckoutView() {
  const router = useRouter();
  const toast = useToast();
  const hydrated = useHydrated();
  const now = useNow();
  const user = useUser();
  const { lines, subtotal, clear } = useCart();
  const uid = useId();
  const mode = useOrderMode();

  const [type, setType] = useState<ServiceType>("collection");
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user ? formatPhone(user.phone) : "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [address, setAddress] = useState<Address>(
    user?.address ?? { line1: "", line2: "", town: "", eircode: "", instructions: "" },
  );
  const [saveAddress, setSaveAddress] = useState(true);
  const [guests, setGuests] = useState(2);
  const [timeMode, setTimeMode] = useState<"asap" | "scheduled">("asap");
  const [dayKey, setDayKey] = useState<string>("");
  const [slot, setSlot] = useState<string>("");
  const [notes, setNotes] = useState("");
  const [payment, setPayment] = useState<PaymentMethod>("cash");
  const [errors, setErrors] = useState<Errors>({});
  const [placing, setPlacing] = useState(false);

  // Fill the form from the account once it loads from storage.
  const [prefilled, setPrefilled] = useState(false);
  if (hydrated && user && !prefilled) {
    setPrefilled(true);
    setName(user.name);
    setPhone(formatPhone(user.phone));
    setEmail(user.email);
    // Start from what was picked on the start screen (Delivery + address, or Collection).
    if (mode) setType(mode.type);
    const startAddress = mode?.type === "delivery" ? mode.address : user.address;
    if (startAddress) setAddress(startAddress);
  }

  // Not signed in: go to login and come back here afterwards.
  useEffect(() => {
    if (hydrated && !user) {
      afterLoginStore.set("/order/checkout");
      router.replace("/order/login");
    }
  }, [hydrated, user, router]);

  const periods = type === "delivery" ? restaurant.hours.delivery : restaurant.hours.collection;
  const lead = restaurant.ordering.leadMinutes[type];
  const slotGroups = useMemo(
    () =>
      now
        ? timeSlots(now, periods, { leadMinutes: lead, stepMinutes: restaurant.ordering.slotMinutes, days: restaurant.ordering.preorderDays })
        : [],
    [now, periods, lead],
  );

  // ASAP only while open and if the order can be ready before closing.
  const open = now ? currentInterval(now, periods) : null;
  const asapPossible = !!open && !!now && now.getTime() + lead * 60_000 <= open.end.getTime();
  const effectiveMode = asapPossible ? timeMode : "scheduled";
  const activeGroup = slotGroups.find((g) => String(g.day.getTime()) === dayKey) ?? slotGroups[0];
  const slotValid = !!activeGroup?.slots.some((s) => s.at.toISOString() === slot);

  const totals = orderTotals(lines);

  if (!hydrated || !user) {
    return <p className="p-10 text-center text-app-muted">Loading…</p>;
  }

  if (lines.length === 0) {
    return (
      <>
        <PageHeader title="Checkout" backHref="/order/menu" />
        <div className="app-card mx-2 mt-4 p-8 text-center lg:mx-auto lg:max-w-[600px]">
          <p className="text-[18px] font-bold text-app-ink">Your cart is empty</p>
          <p className="mt-1 text-app-muted">Add something from the menu to check out.</p>
          <Link href="/order/menu" className="app-btn mt-5">
            Browse the menu
          </Link>
        </div>
      </>
    );
  }

  function validate(): Errors {
    const e: Errors = {};
    if (name.trim().length < 2) e.name = "Please enter your name.";
    const phoneOk = normaliseIrishMobile(phone) || /^\+?\d[\d\s()-]{7,16}$/.test(phone.trim());
    if (!phoneOk) e.phone = "Enter a valid phone number.";
    if (!EMAIL_RE.test(email.trim())) e.email = "Enter a valid email address.";
    if (type === "delivery") {
      if (address.line1.trim().length < 3) e.line1 = "Please enter your street address.";
      if (address.town.trim().length < 2) e.town = "Please enter your town or area.";
      if (address.eircode.trim() && !EIRCODE_RE.test(address.eircode.trim())) e.eircode = "Enter a valid Eircode, e.g. D22 X2Y3.";
    }
    if (effectiveMode === "scheduled" && !slotValid) e.slot = "Please choose a time.";
    return e;
  }

  function placeOrder(ev: FormEvent) {
    ev.preventDefault();
    if (!meetsMinimum(subtotal)) {
      toast(`Minimum order is ${formatPrice(restaurant.ordering.minimumOrderCents)}.`);
      return;
    }
    const found = validate();
    setErrors(found);
    const first = Object.keys(found)[0] as Field | undefined;
    if (first) {
      toast(found[first]!);
      document.getElementById(`${uid}-${first}`)?.focus();
      return;
    }
    if (!now) return;
    setPlacing(true);

    const placedAt = new Date();
    const scheduledAt = effectiveMode === "scheduled" ? new Date(slot) : null;
    const estimated = scheduledAt ?? new Date(placedAt.getTime() + lead * 60_000);
    const order: Order = {
      id: `${placedAt.getTime()}`,
      number: makeOrderNumber(),
      createdAt: placedAt.toISOString(),
      type,
      customer: { name: name.trim(), phone: normaliseIrishMobile(phone) ?? phone.trim(), email: email.trim() },
      address: type === "delivery" ? { ...address } : null,
      guests: type === "dine-in" ? guests : null,
      time: scheduledAt ? { kind: "scheduled", at: scheduledAt.toISOString() } : { kind: "asap" },
      estimatedAt: estimated.toISOString(),
      payment,
      notes: notes.trim(),
      lines,
      totals,
    };

    ordersStore.set((prev) => [order, ...prev]);
    if (user) {
      userStore.set({
        ...user,
        name: user.name || order.customer.name,
        email: user.email || order.customer.email,
        address: type === "delivery" && saveAddress ? { ...address } : user.address,
      });
    }
    lastOrderStore.set(order.id);
    clear();
    router.push("/order/confirmation");
  }

  // Show an error only while it still applies, so fixing a field clears its message.
  const current = Object.keys(errors).length > 0 ? validate() : {};
  const shown: Errors = Object.fromEntries(
    (Object.keys(errors) as Field[]).filter((k) => current[k]).map((k) => [k, current[k]]),
  );

  const fieldId = (f: Field) => `${uid}-${f}`;
  const payNote =
    type === "delivery"
      ? "Pay the driver when your order arrives."
      : type === "dine-in"
        ? "Pay at the restaurant."
        : "Pay when you collect your order.";

  return (
    <>
      <PageHeader title="Checkout" backHref="/order/menu" />
      <form noValidate onSubmit={placeOrder} className="mx-auto max-w-[1100px] px-2 pt-3 lg:flex lg:gap-6 lg:px-0 lg:pt-4">
        <div className="min-w-0 flex-1">
          {/* Order type */}
          <Section title="How would you like your order?" id={`${uid}-type`}>
            <div role="radiogroup" aria-labelledby={`${uid}-type`} className="flex rounded-full bg-app-panel p-1">
              {TYPES.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  role="radio"
                  aria-checked={type === t.value}
                  onClick={() => {
                    setType(t.value);
                    setSlot("");
                    if (t.value === "collection") orderModeStore.set({ type: "collection", address: null });
                  }}
                  className={`flex-1 cursor-pointer rounded-full py-2.5 text-[16px] transition-colors ${
                    type === t.value ? "bg-app-gradient font-bold text-white" : "text-app-muted"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <p className="mt-3 text-[14px] text-app-muted">
              {type === "delivery"
                ? "We'll deliver to the address below."
                : type === "dine-in"
                  ? `Eat in at ${restaurant.address.line1}, ${restaurant.address.line2}.`
                  : `Collect from ${restaurant.address.full}.`}
            </p>
          </Section>

          {/* Details */}
          <Section title="Your details">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <TextField id={fieldId("name")} label="Name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} error={shown.name} />
              </div>
              <TextField id={fieldId("phone")} label="Mobile number" type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} error={shown.phone} />
              <TextField id={fieldId("email")} label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={shown.email} />
            </div>
          </Section>

          {type === "delivery" && (
            <Section title="Delivery address">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="md:col-span-2">
                  <TextField id={fieldId("line1")} label="Street address" autoComplete="address-line1" value={address.line1} onChange={(e) => setAddress({ ...address, line1: e.target.value })} error={shown.line1} />
                </div>
                <div className="md:col-span-2">
                  <TextField id={`${uid}-line2`} label="Apartment, house name" optional autoComplete="address-line2" value={address.line2} onChange={(e) => setAddress({ ...address, line2: e.target.value })} />
                </div>
                <TextField id={fieldId("town")} label="Town / area" autoComplete="address-level2" placeholder="e.g. Clondalkin" value={address.town} onChange={(e) => setAddress({ ...address, town: e.target.value })} error={shown.town} />
                <TextField id={fieldId("eircode")} label="Eircode" optional autoComplete="postal-code" placeholder="D22 X2Y3" value={address.eircode} onChange={(e) => setAddress({ ...address, eircode: e.target.value.toUpperCase() })} error={shown.eircode} />
                <div className="md:col-span-2">
                  <TextField id={`${uid}-instr`} label="Instructions for the driver" optional value={address.instructions} onChange={(e) => setAddress({ ...address, instructions: e.target.value })} />
                </div>
              </div>
              <label className="mt-4 flex cursor-pointer items-center gap-2 text-[15px]">
                <input type="checkbox" checked={saveAddress} onChange={(e) => setSaveAddress(e.target.checked)} className="h-4 w-4 accent-[#ff7722]" />
                Save this address to my account
              </label>
            </Section>
          )}

          {type === "dine-in" && (
            <Section title="Table">
              <label htmlFor={`${uid}-guests`} className="app-label">
                Number of people
              </label>
              <select id={`${uid}-guests`} value={guests} onChange={(e) => setGuests(Number(e.target.value))} className="app-input max-w-[200px]">
                {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? "person" : "people"}
                  </option>
                ))}
              </select>
              <p className="mt-2 text-[13px] text-app-muted">
                For bigger groups, call us on {restaurant.phone.display} to book a table.
              </p>
            </Section>
          )}

          {/* Time */}
          <Section title={type === "delivery" ? "Delivery time" : type === "dine-in" ? "Arrival time" : "Collection time"}>
            <div className="grid gap-3 md:grid-cols-2">
              <ChoiceCard
                name={`${uid}-time`}
                value="asap"
                checked={effectiveMode === "asap"}
                onChange={() => setTimeMode("asap")}
                disabled={!asapPossible}
                title="As soon as possible"
                subtitle={asapPossible ? `About ${lead} minutes` : "Not available while we're closed"}
              />
              <ChoiceCard
                name={`${uid}-time`}
                value="scheduled"
                checked={effectiveMode === "scheduled"}
                onChange={() => setTimeMode("scheduled")}
                title={asapPossible ? "Schedule for later" : "Pre-order for later"}
                subtitle="Pick a day and time"
              />
            </div>
            {effectiveMode === "scheduled" && (
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <div>
                  <label htmlFor={`${uid}-day`} className="app-label">
                    Day
                  </label>
                  <select
                    id={`${uid}-day`}
                    className="app-input"
                    value={activeGroup ? String(activeGroup.day.getTime()) : ""}
                    onChange={(e) => {
                      setDayKey(e.target.value);
                      setSlot("");
                    }}
                  >
                    {slotGroups.map((g) => (
                      <option key={g.day.getTime()} value={String(g.day.getTime())}>
                        {g.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor={fieldId("slot")} className="app-label">
                    Time
                  </label>
                  <select
                    id={fieldId("slot")}
                    className="app-input"
                    value={slotValid ? slot : ""}
                    onChange={(e) => {
                      setSlot(e.target.value);
                      setErrors((p) => ({ ...p, slot: undefined }));
                    }}
                    aria-invalid={shown.slot ? true : undefined}
                    aria-describedby={shown.slot ? `${fieldId("slot")}-err` : undefined}
                  >
                    <option value="">Choose a time</option>
                    {activeGroup?.slots.map((s) => (
                      <option key={s.at.toISOString()} value={s.at.toISOString()}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                  {shown.slot && (
                    <p id={`${fieldId("slot")}-err`} className="mt-1 text-[13px] text-app-error">
                      {shown.slot}
                    </p>
                  )}
                </div>
                <p className="text-[13px] text-app-muted md:col-span-2">
                  Times after midnight belong to the night before&apos;s opening hours, e.g. Friday 13:00–03:00.
                </p>
              </div>
            )}
          </Section>

          <Section title="Order notes">
            <label htmlFor={`${uid}-notes`} className="sr-only">
              Order notes
            </label>
            <textarea
              id={`${uid}-notes`}
              rows={3}
              maxLength={300}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Anything we should know? (optional)"
              className="app-input resize-none"
            />
          </Section>

          <Section title="Payment">
            <div role="radiogroup" aria-label="Payment method" className="grid gap-3 md:grid-cols-2">
              <ChoiceCard name={`${uid}-pay`} value="cash" checked={payment === "cash"} onChange={() => setPayment("cash")} title="Cash" subtitle={payNote} />
              <ChoiceCard
                name={`${uid}-pay`}
                value="card"
                checked={payment === "card"}
                onChange={() => setPayment("card")}
                title="Card"
                subtitle={type === "delivery" ? "Card machine on delivery" : "Card machine in store"}
              />
            </div>
            {payment === "card" && (
              <p className="mt-3 rounded-[10px] bg-[#fff3ea] px-4 py-3 text-[14px] text-app-text">
                No card details are taken online. You&apos;ll pay by card{" "}
                {type === "delivery" ? "when your order is delivered" : type === "dine-in" ? "at the restaurant" : "when you collect your order"}.
              </p>
            )}
          </Section>
        </div>

        {/* Summary */}
        <aside className="lg:w-[380px] lg:shrink-0" aria-label="Order summary">
          <div className="app-card mb-3 px-5 py-5 lg:sticky lg:top-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[18px] font-bold text-app-ink">Your order</h2>
              <Link href="/order/menu" className="text-[14px] font-bold text-app-orange">
                Edit
              </Link>
            </div>
            <ul className="divide-y divide-app-line">
              {lines.map((l) => (
                <li key={l.key} className="flex gap-3 py-2.5 text-[15px]">
                  <span className="font-bold text-app-orange">{l.quantity}×</span>
                  <span className="min-w-0 flex-1">
                    {l.name}
                    {l.options.length > 0 && <span className="block text-[12px] text-app-faint">{describeOptions(l.options)}</span>}
                    {l.note && <span className="block text-[12px] text-app-faint italic">“{l.note}”</span>}
                  </span>
                  <span>{formatPrice(lineTotal(l))}</span>
                </li>
              ))}
            </ul>


            <dl className="mt-4 space-y-1.5 border-t-2 border-dashed border-[#cfcfcf] pt-3 text-[15px]">
              <div className="flex justify-between pt-1 text-[19px] font-bold text-app-orange">
                <dt>Total</dt>
                <dd>{formatPrice(totals.total)}</dd>
              </div>
            </dl>

            {!meetsMinimum(subtotal) && (
              <p className="mt-3 text-center text-[14px] text-app-orange">
                *minimum order amount {formatPrice(restaurant.ordering.minimumOrderCents)}. Add {formatPrice(amountToMinimum(subtotal))} more.
              </p>
            )}
            <button type="submit" disabled={placing || !meetsMinimum(subtotal)} className="app-btn mt-4 h-[50px] w-full text-[18px]">
              {placing ? "Placing order…" : `Place Order · ${formatPrice(totals.total)}`}
            </button>
            <p className="mt-3 text-center text-[12px] text-app-muted">
              Questions about your order? Call {restaurant.phone.display}.
            </p>
            {effectiveMode === "scheduled" && slotValid && (
              <p className="mt-1 text-center text-[13px] text-app-text">Scheduled for {formatDateTime(new Date(slot))}</p>
            )}
          </div>
        </aside>
      </form>
    </>
  );
}

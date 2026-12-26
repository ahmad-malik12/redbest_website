"use client";

import { restaurant } from "@/data/restaurant";
import { currentInterval, describeOpening, formatHM, nextOpening } from "@/lib/hours";
import { useNow } from "@/lib/use-now";
import { ClockIcon } from "@/components/ui/icons";

/** "Today at 13:00" -> "today at 13:00" mid-sentence. */
const lc = (s: string) => s.replace(/^(Today|Tomorrow)/, (m) => m.toLowerCase());

/**
 * Closed notice. The app screenshots don't include a closed state, so this is our own
 * design in the app's style. Behaviour: the menu stays browsable and orders become
 * pre-orders for a time slot (ASAP is disabled at checkout).
 */
export function ClosedNotice() {
  const now = useNow();
  if (!now) return null;
  const periods = restaurant.hours.collection;
  if (currentInterval(now, periods)) return null;
  const next = nextOpening(now, periods);
  return (
    <div role="status" className="mb-3 flex gap-3 rounded-[14px] border-l-4 border-app-orange bg-white px-5 py-4">
      <ClockIcon size={24} className="mt-0.5 shrink-0 text-app-orange" />
      <div>
        <p className="text-[17px] font-bold text-app-ink">We&apos;re closed right now</p>
        <p className="mt-0.5 text-[15px] text-app-text">
          {next ? <>We open {lc(describeOpening(next, now))}. </> : null}
          You can still browse the menu and pre-order for later.
        </p>
      </div>
    </div>
  );
}

/** "Open now · until 01:00" / "Closed · opens Today at 13:00". */
export function OpenBadge() {
  const now = useNow();
  if (!now) return <span className="text-[13px] text-app-muted">&nbsp;</span>;
  const periods = restaurant.hours.collection;
  const cur = currentInterval(now, periods);
  if (cur)
    return (
      <span className="text-[13px] text-[#2e9e5b]">
        <span aria-hidden>●</span> Open now · until {formatHM(cur.end)}
      </span>
    );
  const next = nextOpening(now, periods);
  return (
    <span className="text-[13px] text-app-error">
      <span aria-hidden>●</span> Closed{next ? ` · opens ${lc(describeOpening(next, now))}` : ""}
    </span>
  );
}

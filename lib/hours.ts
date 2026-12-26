/**
 * Opening-hours logic. A period whose close time is at or before its open time
 * runs past midnight (e.g. Fri 13:00–03:00 ends Saturday 03:00; Sun 13:00–00:00
 * ends at midnight). Uses the browser's local time (the site is for Dublin).
 */
import type { OpeningPeriod } from "@/data/restaurant";

export type OpenInterval = {
  start: Date;
  end: Date;
  /** Local midnight of the day the period starts on (the "business day"). */
  day: Date;
};

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const SHORT_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function parseHM(hm: string): [number, number] {
  const [h, m] = hm.split(":").map(Number);
  return [h, m];
}

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function addDays(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}

/** Intervals of every period that STARTS on the given day. */
export function intervalsStartingOn(day: Date, periods: readonly OpeningPeriod[]): OpenInterval[] {
  const d0 = startOfDay(day);
  const dow = d0.getDay();
  const out: OpenInterval[] = [];
  for (const p of periods) {
    if (!(p.days as readonly number[]).includes(dow)) continue;
    const [oh, om] = parseHM(p.open);
    const [ch, cm] = parseHM(p.close);
    const start = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate(), oh, om);
    const overnight = ch * 60 + cm <= oh * 60 + om;
    const end = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + (overnight ? 1 : 0), ch, cm);
    out.push({ start, end, day: d0 });
  }
  return out.sort((a, b) => a.start.getTime() - b.start.getTime());
}

/** Intervals from the day before `from` (overnight spill) up to `days` days ahead. */
export function intervalsAround(from: Date, days: number, periods: readonly OpeningPeriod[]): OpenInterval[] {
  const out: OpenInterval[] = [];
  for (let i = -1; i < days; i++) out.push(...intervalsStartingOn(addDays(from, i), periods));
  return out;
}

export function currentInterval(now: Date, periods: readonly OpeningPeriod[]): OpenInterval | null {
  return intervalsAround(now, 1, periods).find((iv) => iv.start <= now && now < iv.end) ?? null;
}

export function isOpenAt(now: Date, periods: readonly OpeningPeriod[]): boolean {
  return currentInterval(now, periods) !== null;
}

export function nextOpening(now: Date, periods: readonly OpeningPeriod[]): OpenInterval | null {
  return intervalsAround(now, 8, periods).find((iv) => iv.start > now) ?? null;
}

export function formatHM(d: Date): string {
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

/** "Today", "Tomorrow" or "Saturday 21 Dec". */
export function dayLabel(day: Date, now: Date): string {
  const diff = Math.round((startOfDay(day).getTime() - startOfDay(now).getTime()) / 86_400_000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff === -1) return "Yesterday";
  return `${DAY_NAMES[day.getDay()]} ${day.getDate()} ${day.toLocaleString("en-IE", { month: "short" })}`;
}

/** "Today at 13:00", "Tomorrow at 13:00", "Sunday at 13:00". */
export function describeOpening(iv: OpenInterval, now: Date): string {
  const label = dayLabel(iv.start, now);
  const diff = Math.round((startOfDay(iv.start).getTime() - startOfDay(now).getTime()) / 86_400_000);
  const name = diff >= 2 ? DAY_NAMES[iv.start.getDay()] : label;
  return `${name} at ${formatHM(iv.start)}`;
}

/** "Sat 21 Dec, 00:30": unambiguous, used for confirmations. */
export function formatDateTime(d: Date): string {
  return `${SHORT_DAYS[d.getDay()]} ${d.getDate()} ${d.toLocaleString("en-IE", { month: "short" })}, ${formatHM(d)}`;
}

export type SlotGroup = {
  /** Business day the slots belong to. */
  day: Date;
  label: string;
  slots: { at: Date; label: string }[];
};

/**
 * Pickup/delivery time slots within opening hours.
 * Earliest slot: opening time + lead, and never before now + lead.
 * Last slot: one step before closing. Slots after midnight keep their business day
 * and are labelled e.g. "00:30 (Sat)".
 */
export function timeSlots(
  now: Date,
  periods: readonly OpeningPeriod[],
  opts: { leadMinutes: number; stepMinutes: number; days: number },
): SlotGroup[] {
  const stepMs = opts.stepMinutes * 60_000;
  const earliest = now.getTime() + opts.leadMinutes * 60_000;
  const groups = new Map<number, SlotGroup>();

  for (const iv of intervalsAround(now, opts.days, periods)) {
    const first = Math.max(iv.start.getTime() + opts.leadMinutes * 60_000, earliest);
    // Round up to the slot grid (aligned to the hour).
    let t = Math.ceil(first / stepMs) * stepMs;
    const key = iv.day.getTime();
    for (; t < iv.end.getTime(); t += stepMs) {
      const at = new Date(t);
      if (!groups.has(key)) {
        // A period that started yesterday and is still running is "Tonight".
        const label = iv.day < startOfDay(now) ? "Tonight" : dayLabel(iv.day, now);
        groups.set(key, { day: iv.day, label, slots: [] });
      }
      const nextDay = startOfDay(at).getTime() !== iv.day.getTime();
      groups.get(key)!.slots.push({
        at,
        label: nextDay ? `${formatHM(at)} (${SHORT_DAYS[at.getDay()]})` : formatHM(at),
      });
    }
  }
  return [...groups.values()].filter((g) => g.slots.length > 0).sort((a, b) => a.day.getTime() - b.day.getTime());
}

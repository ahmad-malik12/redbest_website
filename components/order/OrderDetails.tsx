import { restaurant } from "@/data/restaurant";
import type { Order } from "@/lib/account";
import { formatPhone } from "@/lib/account";
import { formatDateTime } from "@/lib/hours";
import { describeOptions, formatPrice, lineTotal } from "@/lib/pricing";

const TYPE_LABEL = { collection: "Collection", delivery: "Delivery", "dine-in": "Dine in" } as const;

export function orderTypeLabel(order: Order) {
  return TYPE_LABEL[order.type];
}

/** Items, totals and fulfilment details of a placed order. */
export default function OrderDetails({ order }: { order: Order }) {
  const t = order.totals;
  return (
    <div className="text-[15px]">
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
        <dt className="text-app-muted">Order type</dt>
        <dd>
          {TYPE_LABEL[order.type]}
          {order.guests ? ` · ${order.guests} ${order.guests === 1 ? "person" : "people"}` : ""}
        </dd>
        <dt className="text-app-muted">{order.time.kind === "asap" ? "Estimated" : "Scheduled"}</dt>
        <dd>
          {formatDateTime(new Date(order.estimatedAt))}
          {order.time.kind === "asap" ? " (ASAP)" : ""}
        </dd>
        {order.address && (
          <>
            <dt className="text-app-muted">Deliver to</dt>
            <dd>
              {[order.address.line1, order.address.line2, order.address.town, order.address.eircode].filter(Boolean).join(", ")}
              {order.address.instructions && <span className="block text-[13px] text-app-muted">{order.address.instructions}</span>}
            </dd>
          </>
        )}
        {order.type !== "delivery" && (
          <>
            <dt className="text-app-muted">Where</dt>
            <dd>{restaurant.address.full}</dd>
          </>
        )}
        <dt className="text-app-muted">Payment</dt>
        <dd>{order.payment === "cash" ? "Cash" : "Card"} (pay {order.type === "delivery" ? "on delivery" : order.type === "dine-in" ? "at the restaurant" : "on collection"})</dd>
        <dt className="text-app-muted">Name</dt>
        <dd>
          {order.customer.name} · {formatPhone(order.customer.phone)}
        </dd>
        {order.notes && (
          <>
            <dt className="text-app-muted">Notes</dt>
            <dd>{order.notes}</dd>
          </>
        )}
      </dl>

      <ul className="mt-4 divide-y divide-app-line border-t border-app-line">
        {order.lines.map((l) => (
          <li key={l.key} className="flex gap-3 py-2.5">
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

      <dl className="space-y-1 border-t-2 border-dashed border-[#cfcfcf] pt-3">
        <div className="flex justify-between text-[18px] font-bold text-app-orange">
          <dt>Total</dt>
          <dd>{formatPrice(t.total)}</dd>
        </div>
      </dl>
    </div>
  );
}

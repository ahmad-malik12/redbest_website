"use client";

import Link from "next/link";
import { restaurant } from "@/data/restaurant";
import { lastOrderStore, useOrders } from "@/lib/account";
import { formatHM } from "@/lib/hours";
import { useHydrated, useStore } from "@/lib/persistent-store";
import { CheckIcon } from "@/components/ui/icons";
import OrderDetails from "./OrderDetails";

/** "Order placed" screen. Frontend only: nothing was sent to the restaurant. */
export default function ConfirmationView() {
  const hydrated = useHydrated();
  const orders = useOrders();
  const lastId = useStore(lastOrderStore);
  const order = orders.find((o) => o.id === lastId) ?? null;

  if (!hydrated) return <p className="p-10 text-center text-app-muted">Loading…</p>;

  if (!order) {
    return (
      <div className="app-card mx-2 mt-6 p-8 text-center lg:mx-auto lg:max-w-[560px]">
        <p className="text-[18px] font-bold text-app-ink">No recent order</p>
        <p className="mt-1 text-app-muted">Your order history is in the Orders tab.</p>
        <div className="mt-5 flex justify-center gap-3">
          <Link href="/order/menu" className="app-btn">
            Back to menu
          </Link>
          <Link href="/order/orders" className="app-btn-outline">
            My orders
          </Link>
        </div>
      </div>
    );
  }

  const eta = new Date(order.estimatedAt);
  const verb = order.type === "delivery" ? "delivered" : order.type === "dine-in" ? "ready for you" : "ready to collect";

  return (
    <div className="mx-auto max-w-[620px] px-2 pt-6 pb-6">
      <div className="app-card px-6 pt-8 pb-6 text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-app-gradient text-white">
          <CheckIcon size={44} />
        </div>
        <h1 className="mt-5 text-[26px] font-bold text-app-ink">Order placed!</h1>
        <p className="mt-1 text-[15px] text-app-muted">Thank you, {order.customer.name.split(" ")[0]}.</p>
        <p className="mt-5 text-[14px] text-app-muted">Order number</p>
        <p className="text-[24px] font-bold tracking-wide text-app-orange">{order.number}</p>
        <div className="mx-auto mt-4 max-w-[360px] rounded-[12px] bg-app-panel px-4 py-3">
          <p className="text-[14px] text-app-muted">{order.time.kind === "asap" ? "Estimated time" : "Scheduled for"}</p>
          <p className="text-[22px] font-bold text-app-ink">{formatHM(eta)}</p>
          <p className="text-[14px] text-app-text">
            {order.time.kind === "asap"
              ? `Your order will be ${verb} in about ${Math.round((eta.getTime() - new Date(order.createdAt).getTime()) / 60000)} minutes.`
              : `Your order will be ${verb} at this time.`}
          </p>
        </div>
        <p className="mt-4 text-[13px] text-app-muted">
          Need to change something? Call us on{" "}
          <a href={`tel:${restaurant.phone.tel}`} className="font-bold text-app-orange">
            {restaurant.phone.display}
          </a>
          .
        </p>
      </div>

      <section aria-labelledby="summary-h" className="app-card mt-3 px-6 py-5">
        <h2 id="summary-h" className="mb-3 text-[18px] font-bold text-app-ink">
          Order summary
        </h2>
        <OrderDetails order={order} />
      </section>

      <div className="mt-4 flex gap-3">
        <Link href="/order/menu" className="app-btn flex-1">
          Back to menu
        </Link>
        <Link href="/order/orders" className="app-btn-outline flex-1">
          My orders
        </Link>
      </div>
    </div>
  );
}

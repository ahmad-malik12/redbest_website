import { restaurant } from "@/data/restaurant";
import { OrdersView } from "@/components/order/AccountPages";

export const metadata = { title: `My orders | ${restaurant.name}` };

export default function Page() {
  return (
    <main>
      <OrdersView />
    </main>
  );
}

import { OrdersView } from "@/components/order/AccountPages";

export const metadata = { title: "My orders | Red Best Pizza" };

export default function Page() {
  return (
    <main>
      <OrdersView />
    </main>
  );
}

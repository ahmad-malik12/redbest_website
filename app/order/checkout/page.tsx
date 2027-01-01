import { restaurant } from "@/data/restaurant";
import CheckoutView from "@/components/order/CheckoutView";

export const metadata = { title: `Checkout | ${restaurant.name}` };

export default function CheckoutPage() {
  return (
    <main>
      <CheckoutView />
    </main>
  );
}

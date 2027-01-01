import { restaurant } from "@/data/restaurant";
import ConfirmationView from "@/components/order/ConfirmationView";

export const metadata = { title: `Order placed | ${restaurant.name}` };

export default function Page() {
  return (
    <main>
      <ConfirmationView />
    </main>
  );
}

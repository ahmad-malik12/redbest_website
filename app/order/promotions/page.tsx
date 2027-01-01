import { restaurant } from "@/data/restaurant";
import { PromotionsView } from "@/components/order/AccountPages";

export const metadata = { title: `Promotions | ${restaurant.name}` };

export default function Page() {
  return (
    <main>
      <PromotionsView />
    </main>
  );
}

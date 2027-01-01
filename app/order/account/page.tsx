import { restaurant } from "@/data/restaurant";
import { AccountView } from "@/components/order/AccountPages";

export const metadata = { title: `Account | ${restaurant.name}` };

export default function Page() {
  return (
    <main>
      <AccountView />
    </main>
  );
}

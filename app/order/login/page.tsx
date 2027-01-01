import { restaurant } from "@/data/restaurant";
import LoginFlow from "@/components/order/LoginFlow";

export const metadata = { title: `Sign in | ${restaurant.name}` };

export default function Page() {
  return (
    <main>
      <LoginFlow />
    </main>
  );
}

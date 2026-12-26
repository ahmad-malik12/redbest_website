import ConfirmationView from "@/components/order/ConfirmationView";

export const metadata = { title: "Order placed | Red Best Pizza" };

export default function Page() {
  return (
    <main>
      <ConfirmationView />
    </main>
  );
}

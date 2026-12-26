import CartPanel from "@/components/order/CartPanel";

export default function CartPage() {
  return (
    <main className="mx-auto max-w-[640px] px-0 pt-0 md:px-4 md:pt-5">
      <h1 className="sr-only">Your cart</h1>
      <CartPanel variant="page" />
    </main>
  );
}

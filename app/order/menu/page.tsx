import { menu } from "@/lib/menu";
import MenuView from "@/components/order/MenuView";
import CartPanel from "@/components/order/CartPanel";

export default function OrderMenuPage() {
  return (
    // Desktop: fills the window under the banner; menu and cart scroll separately (as in the app).
    <main className="mx-auto flex max-w-[1600px] gap-8 px-2 lg:min-h-0 lg:flex-1 lg:px-5 lg:pt-5">
      <h1 className="sr-only">Order online – menu</h1>
      <div id="menu-scroll" className="min-w-0 flex-1 lg:relative lg:overflow-y-auto lg:overscroll-contain lg:pr-1">
        <MenuView categories={menu.categories} />
      </div>
      <aside className="hidden w-[340px] shrink-0 lg:block" aria-label="Your cart">
        <div className="h-full pb-5">
          <CartPanel />
        </div>
      </aside>
    </main>
  );
}

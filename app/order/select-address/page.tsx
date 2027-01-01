import { restaurant } from "@/data/restaurant";
import type { Metadata } from "next";
import AddressFlow from "@/components/order/AddressFlow";

export const metadata: Metadata = { title: `Delivery address | ${restaurant.name}` };

export default function SelectAddressPage() {
  return <AddressFlow />;
}

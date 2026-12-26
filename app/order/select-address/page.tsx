import type { Metadata } from "next";
import AddressFlow from "@/components/order/AddressFlow";

export const metadata: Metadata = { title: "Delivery address | Red Best Pizza" };

export default function SelectAddressPage() {
  return <AddressFlow />;
}

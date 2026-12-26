"use client";

import { useRouter } from "next/navigation";
import { ArrowLeftIcon } from "@/components/ui/icons";

/** White top bar with an orange back arrow and orange title (as on the app's sign-up screen). */
export default function PageHeader({ title, backHref }: { title: string; backHref?: string }) {
  const router = useRouter();
  return (
    <div className="sticky top-0 z-30 flex h-[52px] items-center bg-white px-2 shadow-[0_1px_0_#eee] lg:static lg:mx-auto lg:mt-5 lg:max-w-[1100px] lg:rounded-[14px] lg:shadow-none">
      <button
        type="button"
        onClick={() => (backHref ? router.push(backHref) : router.back())}
        className="flex h-11 w-11 cursor-pointer items-center justify-center text-app-orange"
        aria-label="Back"
      >
        <ArrowLeftIcon size={24} />
      </button>
      <h1 className="flex-1 pr-11 text-center text-[18px] font-bold text-app-orange">{title}</h1>
    </div>
  );
}

"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useId, useState, type ReactNode } from "react";
import { restaurant } from "@/data/restaurant";
import { addressStepStore, orderModeStore } from "@/lib/order-mode";
import Dialog from "@/components/ui/Dialog";
import { CloseIcon } from "@/components/ui/icons";

/** White rounded card with the round logo on top, shared by the start screens. */
export function StartCard({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return (
    <div
      className={`mx-auto mt-2.5 w-[calc(100%-16px)] rounded-[16px] bg-white px-5 pt-6 pb-10 md:px-6 ${
        wide ? "max-w-[588px]" : "max-w-[442px]"
      }`}
    >
      {children}
    </div>
  );
}

export function StartLogo() {
  return (
    <Image
      src={restaurant.images.logo}
      alt={restaurant.name}
      width={200}
      height={200}
      preload
      className="mx-auto h-[170px] w-[170px] rounded-full object-cover md:h-[200px] md:w-[200px]"
    />
  );
}

type Legal = "terms" | "privacy";
const LEGAL: Record<Legal, { title: string; body: string }> = {
  terms: {
    title: "Terms of Service",
    body: "PLACEHOLDER: the restaurant's Terms of Service go here. This is a student demo site; no real orders are taken online. Orders are placed by phone.",
  },
  privacy: {
    title: "Privacy Policy",
    body: "PLACEHOLDER: the restaurant's Privacy Policy goes here. This demo keeps everything you enter in your own browser only. Nothing is sent to a server.",
  },
};

/** First screen of the ordering app: Delivery OR Collection. */
export default function StartView() {
  const router = useRouter();
  const [legal, setLegal] = useState<Legal | null>(null);
  const titleId = useId();

  return (
    <main className="flex flex-1 flex-col">
      <h1 className="sr-only">Order online from {restaurant.name}: delivery or collection</h1>
      <StartCard>
        <StartLogo />
        <div className="mx-auto mt-10 max-w-[391px]">
          <button
            type="button"
            className="app-btn h-[42px] w-full text-[17px] font-normal"
            onClick={() => {
              addressStepStore.set(null); // always start at "Please Enter your address"
              router.push("/order/select-address");
            }}
          >
            Delivery
          </button>
          <div className="my-7 flex items-center gap-4" aria-hidden>
            <span className="h-px flex-1 bg-[#cfcfcf]" />
            <span className="text-[17px] text-app-text">OR</span>
            <span className="h-px flex-1 bg-[#cfcfcf]" />
          </div>
          <button
            type="button"
            className="app-btn-outline h-[42px] w-full bg-white text-[17px] font-normal"
            onClick={() => {
              orderModeStore.set({ type: "collection", address: null });
              router.push("/order/menu");
            }}
          >
            Collection
          </button>
        </div>
      </StartCard>

      <p className="mt-auto px-4 pt-10 pb-12 text-center text-[15px] text-[#555]">
        By continuing you agree to our{" "}
        <button type="button" onClick={() => setLegal("terms")} className="cursor-pointer font-bold text-app-orange hover:underline">
          Terms of Service
        </button>{" "}
        and{" "}
        <button type="button" onClick={() => setLegal("privacy")} className="cursor-pointer font-bold text-app-orange hover:underline">
          Privacy Policy
        </button>
      </p>

      <Dialog open={legal !== null} onClose={() => setLegal(null)} labelledBy={titleId} variant="center">
        {legal && (
          <div className="relative p-6">
            <button
              type="button"
              onClick={() => setLegal(null)}
              aria-label="Close"
              className="absolute top-3 right-3 flex h-10 w-10 cursor-pointer items-center justify-center text-app-muted"
            >
              <CloseIcon size={22} />
            </button>
            <h2 id={titleId} className="pr-8 text-[20px] font-bold text-app-ink">
              {LEGAL[legal].title}
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-app-text">{LEGAL[legal].body}</p>
          </div>
        )}
      </Dialog>
    </main>
  );
}

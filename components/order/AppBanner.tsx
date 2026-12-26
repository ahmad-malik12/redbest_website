"use client";

import Image from "next/image";
import Link from "next/link";
import { restaurant } from "@/data/restaurant";
import { createPersistentStore, useStore } from "@/lib/persistent-store";
import { CloseIcon } from "@/components/ui/icons";

const dismissedStore = createPersistentStore<boolean>("rb-app-banner-dismissed", false, "session");

/** Grey "Download our app for exclusive offers!" bar at the top of the ordering app. */
export default function AppBanner() {
  const dismissed = useStore(dismissedStore);
  if (dismissed) return null;
  return (
    <div className="flex items-center gap-3 bg-app-banner px-2 py-2 text-white md:px-2">
      <Link href="/" className="shrink-0 bg-white" aria-label={`${restaurant.name} website`}>
        <Image src={restaurant.images.logo} alt="" width={70} height={70} className="h-[60px] w-[60px] p-0.5 md:h-[66px] md:w-[66px]" />
      </Link>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] md:text-[17px]">Download our app for exclusive offers!</p>
        <div className="mt-1 flex gap-2">
          <a href={restaurant.appLinks.ios} aria-label="Download on the App Store">
            <Image src={restaurant.images.appStoreBadge} alt="Download on the App Store" width={205} height={67} className="h-[30px] w-auto rounded-[5px]" />
          </a>
          <a href={restaurant.appLinks.android} aria-label="Get it on Google Play">
            <Image src={restaurant.images.googlePlayBadge} alt="Get it on Google Play" width={205} height={67} className="h-[30px] w-auto rounded-[5px]" />
          </a>
        </div>
      </div>
      <button
        type="button"
        onClick={() => dismissedStore.set(true)}
        className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center text-white"
        aria-label="Close app banner"
      >
        <CloseIcon size={26} strokeWidth={2.2} />
      </button>
    </div>
  );
}

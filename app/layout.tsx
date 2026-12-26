import type { Metadata } from "next";
import { Lato, Playfair_Display, Roboto } from "next/font/google";
import { restaurant } from "@/data/restaurant";
import "./globals.css";

const roboto = Roboto({
  variable: "--font-roboto",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

/** Ordering app font. */
const lato = Lato({
  variable: "--font-lato",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  title: `${restaurant.name} | ${restaurant.locality} – Pizza, Kebabs & Desi Food`,
  description: `${restaurant.hero.subtitle} at ${restaurant.name}, ${restaurant.address.full}. ${restaurant.hero.services}.`,
  icons: { icon: restaurant.images.logo },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-IE"
      className={`${roboto.variable} ${playfair.variable} ${lato.variable} antialiased`}
    >
      <body>{children}</body>
    </html>
  );
}

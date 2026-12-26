import Navbar from "@/components/landing/Navbar";
import Hero from "@/components/landing/Hero";
import About from "@/components/landing/About";
import Gallery from "@/components/landing/Gallery";
import Reservation from "@/components/landing/Reservation";
import Contact from "@/components/landing/Contact";
import Footer from "@/components/landing/Footer";
import CookieBanner from "@/components/landing/CookieBanner";
import ScrollTop from "@/components/landing/ScrollTop";

export default function Home() {
  return (
    <div className="landing min-h-screen">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100000] focus:bg-zq-accent focus:px-3 focus:py-2 focus:text-black"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main">
        <Hero />
        <About />
        <Gallery />
        <Reservation />
        <Contact />
      </main>
      <Footer />
      <ScrollTop />
      <CookieBanner />
    </div>
  );
}

import { Header } from "@/components/landing/header";
import { Hero } from "@/components/landing/hero";
import { WhatIsOrbit } from "@/components/landing/what-is-orbit";
import { WhoIsItFor } from "@/components/landing/who-is-it-for";
import { Benefits } from "@/components/landing/benefits";
import { Testimonials } from "@/components/landing/testimonials";
import { Contact } from "@/components/landing/contact";
import { Footer } from "@/components/landing/footer";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col scroll-smooth">
      <Header />
      <main className="flex-1">
        <Hero />
        <WhatIsOrbit />
        <Benefits />
        <WhoIsItFor />
        <Testimonials />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}

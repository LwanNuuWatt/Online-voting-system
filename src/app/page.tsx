import { Navbar } from "@/components/landing/navbar";
import { Hero } from "@/components/landing/hero";
import { Features } from "@/components/landing/features";
import { HowItWorks } from "@/components/landing/how-it-works";
import { UseCases } from "@/components/landing/use-cases";
import { Cta } from "@/components/landing/cta";
import { Footer } from "@/components/landing/footer";

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-white dark:bg-[#0a0a0f] text-slate-900 dark:text-slate-50 selection:bg-violet-500/30">
      <Navbar />
      <Hero />
      <Features />
      <HowItWorks />
      <UseCases />
      <Cta />
      <Footer />
    </main>
  );
}

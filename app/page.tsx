import { Navbar } from "@/components/navbar";
import { Hero } from "@/components/hero";
import { Comparison } from "@/components/comparison";
import { HowItWorks } from "@/components/how-it-works";
import { Simplification } from "@/components/simplification";
import { UseCases } from "@/components/use-cases";
import { Architecture } from "@/components/architecture";
import { LiveTransaction } from "@/components/live-transaction";
import { EdgeCases } from "@/components/edge-cases";
import { CTA } from "@/components/cta";
import { Footer } from "@/components/footer";

export default function Home() {
  return (
    <main className="bg-sys-bg min-h-screen text-sys-text overflow-x-hidden relative">
      <div className="absolute inset-0 pointer-events-none mix-blend-overlay opacity-20" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }} />
      <Navbar />
      <Hero />
      <Comparison />
      <HowItWorks />
      <Simplification />
      <UseCases />
      <Architecture />
      <LiveTransaction />
      <EdgeCases />
      <CTA />
      <Footer />
    </main>
  );
}

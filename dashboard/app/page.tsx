import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Benefits from "@/components/Benefits";
import DigitalFootprint from "@/components/DigitalFootprint";
import ContentTheft from "@/components/ContentTheft";
import TargetAudience from "@/components/TargetAudience";
import Features from "@/components/Features";
import Testimonials from "@/components/Testimonials";
import Integrations from "@/components/Integrations";
import Pricing from "@/components/Pricing";
import Comparison from "@/components/Comparison";
import FeaturedArticles from "@/components/FeaturedArticles";
import FAQ from "@/components/FAQ";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <main className="min-h-screen bg-oo-canvas">
      <Navbar />
      <Hero />
      <DigitalFootprint />
      <ContentTheft />
      <Benefits />
      <Integrations />
      <TargetAudience />
      <Features />
      <Testimonials />
      <Pricing />
      <Comparison />
      <FeaturedArticles />
      <FAQ />
      <Footer />
    </main>
  );
}

import Navigation from "@/components/Navigation";
import HeroSection from "@/components/HeroSection";
import BrandIdentity from "@/components/BrandIdentity";
import FeaturedProducts from "@/components/FeaturedProducts";
import EditorialBanner from "@/components/EditorialBanner";
import LifestyleSection from "@/components/LifestyleSection";
import Newsletter from "@/components/Newsletter";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navigation />
      <HeroSection />
      <BrandIdentity />
      <FeaturedProducts />
      <EditorialBanner />
      <LifestyleSection />
      <Newsletter />
      <Footer />
    </div>
  );
}

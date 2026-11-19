import type { Metadata } from "next";

import Navbar from "@/components/layout/Navbar";
import Hero from "@/components/home/Hero";
import BrandStatement from "@/components/home/BrandStatement";
import FeaturedProducts from "@/features/products/components/featured-products";
import ProductGrid from "@/features/products/components/product-grid";
import Footer from "@/components/layout/Footer";
import { getActiveBanners } from "@/features/banners/actions/get-banners";
import PromotionBanner from "@/features/banners/components/promotion-banner";

const homeTitle = "Shyam Manufacturers | Paper Cup Manufacturer in Samana, Punjab";
const homeDescription =
  "Shyam Manufacturers makes food-safe paper cups in Samana, Punjab. 150 ml, 200 ml and 250 ml cups in premium designs for cafés, caterers and bulk orders across India.";

export const metadata: Metadata = {
  title: homeTitle,
  description: homeDescription,
  alternates: {
    canonical: "/",
  },
  // A page-level openGraph/twitter object replaces the layout's entirely,
  // so the image and site details have to be repeated here.
  openGraph: {
    type: "website",
    siteName: "Shyam Manufacturers",
    url: "/",
    title: homeTitle,
    description: homeDescription,
    images: [
      {
        url: "/assets/factory-hero.png",
        width: 1200,
        height: 630,
        alt: "Shyam Manufacturers paper cup factory in Samana, Punjab",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: homeTitle,
    description: homeDescription,
    images: ["/assets/factory-hero.png"],
  },
};

export default async function HomePage() {
  const [heroBanners, promotionBanners] = await Promise.all([
    getActiveBanners("hero"),
    getActiveBanners("promotion"),
  ]);

  return (
    <main className="bg-white">
      <Navbar />
      <Hero banners={heroBanners} />
      <FeaturedProducts />
      {promotionBanners[0] && (
        <PromotionBanner banner={promotionBanners[0]} />
      )}
      <BrandStatement />
      <ProductGrid />
      <Footer />
    </main>
  );
}
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { getCollections } from "@/features/collections/actions/get-collections";
import CollectionCard from "@/features/collections/components/collection-card";
import { getActiveBanners } from "@/features/banners/actions/get-banners";
import PromotionBanner from "@/features/banners/components/promotion-banner";

export const metadata: Metadata = {
  title: "Collections",
  description:
    "Our paper cup designs, grouped by drink and style.",
  alternates: {
    canonical: "/collections",
  },
};

export default async function CollectionsPage() {
  const [collections, collectionBanners] = await Promise.all([
    getCollections(),
    getActiveBanners("collection"),
  ]);

  const active = collections.filter(
    (collection) => collection.is_active !== false
  );

  const featured = active.find((collection) => collection.is_featured);
  const rest = active.filter(
    (collection) => collection.id !== featured?.id
  );

  return (
    <>
      <Navbar />
      <div className="h-[calc(64px+var(--announcement-h,0px))] md:h-[calc(110px+var(--announcement-h,0px))]" aria-hidden="true" />

      <main className="min-h-screen bg-white">
        {/* HEADER */}
        <section className="border-b border-[#dfe2d9] bg-white px-5 py-10 sm:px-8 md:py-14 lg:px-12 xl:px-16">
          <div className="mx-auto max-w-[1680px]">
            <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.1em] text-[#657069]">
              <Link href="/" className="transition-colors hover:text-[#18231e]">
                Home
              </Link>

              <ChevronRight size={12} strokeWidth={1.5} />

              <span className="text-[#18231e]">Collections</span>
            </div>

            <h1 className="mt-4 font-serif text-[2.6rem] leading-none tracking-[-0.03em] text-[#18231e] sm:text-[3.4rem]">
              Collections
            </h1>

            <p className="mt-4 max-w-[560px] font-sans text-[13px] leading-6 text-[#657069] sm:text-[14px]">
              Our paper cup designs, grouped by drink,
              craft and style.
            </p>
          </div>
        </section>

        {collectionBanners[0] && (
          <PromotionBanner banner={collectionBanners[0]} />
        )}

        {active.length === 0 ? (
          <div className="mx-auto max-w-[1680px] px-5 py-24 text-center sm:px-8 lg:px-12 xl:px-16">
            <p className="text-[9px] font-medium uppercase tracking-[0.25em] text-[#b9461a]">
              Coming Soon
            </p>

            <h2 className="mt-4 font-serif text-3xl tracking-[-0.03em] text-[#18231e]">
              Collections coming soon.
            </h2>

            <p className="mt-2 text-[13px] text-[#657069]">
              We&apos;re curating something special. Check back shortly.
            </p>
          </div>
        ) : (
          <div className="mx-auto max-w-[1680px] px-5 py-14 sm:px-8 md:py-16 lg:px-12 xl:px-16">
            {/* FEATURED */}
            {featured && (
              <div className="mb-14 md:mb-16">
                <p className="mb-4 text-[9px] font-medium uppercase tracking-[0.3em] text-[#b9461a]">
                  Featured Edit
                </p>

                <CollectionCard
                  collection={featured}
                  aspect="aspect-[21/9]"
                  sizes="100vw"
                />
              </div>
            )}

            {/* ALL COLLECTIONS */}
            {rest.length > 0 && (
              <>
                {featured && (
                  <p className="mb-4 text-[9px] font-medium uppercase tracking-[0.3em] text-[#b9461a]">
                    All Collections
                  </p>
                )}

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-8">
                  {rest.map((collection) => (
                    <CollectionCard
                      key={collection.id}
                      collection={collection}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}

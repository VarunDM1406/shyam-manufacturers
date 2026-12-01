import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ChevronRight } from "lucide-react";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { getSiteContact } from "@/lib/site-contact";

export const metadata: Metadata = {
  title: "About",
  description:
    "Shyam Manufacturers makes food-safe paper cups in Samana, Punjab for cafés, caterers and distributors across India.",
  alternates: {
    canonical: "/about",
  },
};

export default async function AboutPage() {
  const { whatsappUrl } = await getSiteContact();

  return (
    <>
      <Navbar />
      <div className="h-[calc(64px+var(--announcement-h,0px))] md:h-[calc(110px+var(--announcement-h,0px))]" aria-hidden="true" />

      <main className="min-h-screen bg-white">
        {/* HERO */}
        <section className="relative h-[70svh] min-h-[420px] w-full overflow-hidden bg-[#0f1a14]">
          <img src="/assets/factory-hero.png" alt="" className="absolute inset-0 h-full w-full object-cover opacity-80" />

          <div className="absolute inset-0 bg-black/35" />

          <div className="relative flex h-full flex-col justify-end px-5 pb-12 sm:px-8 md:pb-16 lg:px-12 xl:px-16">
            <div className="mx-auto w-full max-w-[1680px]">
              <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.1em] text-white/85">
                <Link href="/" className="transition-colors hover:text-white">
                  Home
                </Link>

                <ChevronRight size={12} strokeWidth={1.5} />

                <span className="text-white">About</span>
              </div>

              <h1 className="mt-4 font-serif text-[2.8rem] leading-[0.95] tracking-[-0.03em] text-white sm:text-[4rem]">
                Craft, made
                <br />
                <em>contemporary.</em>
              </h1>
            </div>
          </div>
        </section>

        {/* BRAND STORY */}
        <section className="px-5 py-16 sm:px-8 md:py-20 lg:px-12 xl:px-16">
          <div className="mx-auto grid max-w-[1680px] gap-12 lg:grid-cols-2 lg:gap-20">
            <div>
              <p className="text-[9px] font-medium uppercase tracking-[0.3em] text-[#b9461a]">
                Our Story
              </p>

              <h2 className="mt-4 font-serif text-3xl tracking-[-0.03em] text-[#18231e] sm:text-4xl">
                Made in Samana, Punjab
              </h2>

              <div className="mt-6 space-y-5 text-[14px] leading-7 text-[#657069]">
                <p>
                  Shyam Manufacturers makes food-safe paper cups from our
                  manufacturing unit in Samana, Patiala district, Punjab.
                  We supply cafés, tea stalls, caterers, offices and
                  distributors across India with cups that hold up to a
                  busy counter, order after order.
                </p>

                <p>
                  Our range covers 150 ml, 200 ml and 250 ml cups in a
                  growing collection of printed designs, with custom
                  branding for businesses that want their own cup.
                </p>

                <p>
                  Browse the designs, then talk to us directly on WhatsApp
                  or call +91 76963 49227 for bulk quantities, pricing or
                  custom printing.
                </p>
              </div>
            </div>

            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[2px] lg:aspect-auto">
              <Image
                src="/assets/factory-hero.png"
                alt="Paper cups on the production line at the Shyam Manufacturers factory"
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>
        </section>

        {/* CRAFTSMANSHIP */}
        <section className="border-y border-[#dfe2d9] bg-[#f6f2e9] px-5 py-16 sm:px-8 md:py-20 lg:px-12 xl:px-16">
          <div className="mx-auto max-w-[760px] text-center">
            <p className="text-[9px] font-medium uppercase tracking-[0.3em] text-[#b9461a]">
              Quality
            </p>

            <h2 className="mt-4 font-serif text-3xl tracking-[-0.03em] text-[#18231e] sm:text-4xl">
              Consistency you can hold
            </h2>

            <p className="mt-6 text-[14px] leading-7 text-[#657069]">
              Leak-resistant seams, food-grade inks and quality-tested
              paperboard on every batch. Every cup leaves our floor ready to
              perform, so your counter keeps moving, cup after cup.
            </p>
          </div>
        </section>

        {/* DESIGN PHILOSOPHY */}
        <section className="px-5 py-20 sm:px-8 md:py-28 lg:px-12 xl:px-16">
          <div className="mx-auto max-w-[900px] text-center">
            <h2 className="font-serif text-[2.4rem] leading-[1.05] tracking-[-0.03em] text-[#18231e] sm:text-[3.2rem]">
              &ldquo;Every good pour <em>deserves a better cup.</em>&rdquo;
            </h2>

            <p className="mt-6 text-[13px] uppercase tracking-[0.16em] text-[#657069]">
              What we make, in seven words
            </p>
          </div>
        </section>

        {/* CLOSING */}
        <section className="border-t border-[#dfe2d9] px-5 py-16 text-center sm:px-8 md:py-20 lg:px-12 xl:px-16">
          <div className="mx-auto max-w-[1680px]">
            <h2 className="font-serif text-2xl tracking-[-0.02em] text-[#18231e] sm:text-3xl">
              See it for yourself
            </h2>

            <div className="mt-7 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 bg-[#18231e] px-8 py-3.5 text-[11px] font-medium uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#0f1a14]"
              >
                Shop the Collection
                <ArrowUpRight size={14} strokeWidth={1.5} />
              </Link>

              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border border-[#18231e]/30 px-8 py-3.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#18231e] transition-colors hover:border-[#18231e]"
                >
                  Chat on WhatsApp
                </a>
              )}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

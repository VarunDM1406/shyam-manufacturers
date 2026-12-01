import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "Page Not Found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <>
      <Navbar />
      <div className="h-[calc(64px+var(--announcement-h,0px))] md:h-[calc(110px+var(--announcement-h,0px))]" aria-hidden="true" />

      <main className="flex min-h-[70vh] items-center justify-center bg-white px-6 py-24 text-center">
        <div className="max-w-[520px]">
          <p className="text-[9px] font-medium uppercase tracking-[0.3em] text-[#b9461a]">
            Error 404
          </p>

          <h1 className="mt-4 font-serif text-[2.6rem] leading-[1.02] tracking-[-0.03em] text-[#18231e] sm:text-[3.4rem]">
            This page has
            <br />
            <em>wandered off.</em>
          </h1>

          <p className="mt-5 text-[14px] leading-7 text-[#657069]">
            The link may be broken, or the piece you&apos;re looking for may
            no longer be available. Let&apos;s get you back to something
            beautiful.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 bg-[#18231e] px-8 py-3.5 text-[11px] font-medium uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#0f1a14]"
            >
              Shop the Collection
              <ArrowUpRight size={14} strokeWidth={1.5} />
            </Link>

            <Link
              href="/"
              className="inline-flex items-center gap-2 border border-[#18231e]/30 px-8 py-3.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#18231e] transition-colors hover:border-[#18231e]"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}

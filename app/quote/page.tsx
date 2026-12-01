import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import EnquiryForm from "@/features/enquiries/components/enquiry-form";
import { ENQUIRY_TYPES, type EnquiryType } from "@/features/enquiries/types";

export const metadata: Metadata = {
  title: "Bulk & Custom Print Quote",
  description:
    "Get a quote for bulk paper cups or custom printed cups from Shyam Manufacturers, Samana, Punjab. 150 ml, 200 ml and 250 ml.",
  alternates: { canonical: "/quote" },
};

type Props = {
  searchParams: Promise<{ type?: string; product?: string; size?: string }>;
};

export default async function QuotePage({ searchParams }: Props) {
  const params = await searchParams;
  const type: EnquiryType =
    params.type && params.type in ENQUIRY_TYPES ? (params.type as EnquiryType) : "bulk_quote";

  return (
    <>
      <Navbar />
      <div className="h-[calc(64px+var(--announcement-h,0px))] md:h-[calc(110px+var(--announcement-h,0px))]" aria-hidden="true" />

      <main className="min-h-screen bg-white">
        <section className="border-b border-[#dfe2d9] px-5 py-10 sm:px-8 md:py-14 lg:px-12 xl:px-16">
          <div className="mx-auto max-w-[1680px]">
            <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.1em] text-[#657069]">
              <Link href="/" className="hover:text-[#18231e]">Home</Link>
              <ChevronRight size={12} strokeWidth={1.5} />
              <span className="text-[#18231e]">Get a quote</span>
            </div>
            <h1 className="mt-4 font-serif text-[2.6rem] leading-none tracking-[-0.03em] text-[#18231e] sm:text-[3.4rem]">
              Get a quote
            </h1>
            <p className="mt-4 max-w-[600px] text-[14px] leading-6 text-[#657069]">
              Tell us the design, size and how many cartons you need &mdash; or
              ask about cups printed with your own logo. We reply within one
              business day.
            </p>
          </div>
        </section>

        <section className="px-5 py-12 sm:px-8 lg:px-12 xl:px-16">
          <div className="mx-auto max-w-[760px]">
            <EnquiryForm
              defaultType={type}
              defaultProduct={params.product?.slice(0, 150) ?? ""}
              defaultSize={params.size?.slice(0, 40) ?? ""}
            />
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Mail, MapPin, Phone } from "lucide-react";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { getSiteContact } from "@/lib/site-contact";
import EnquiryForm from "@/features/enquiries/components/enquiry-form";
import {
  InstagramIcon,
  FacebookIcon,
  WhatsAppIcon,
} from "@/components/icons/social";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Shyam Manufacturers.",
  alternates: {
    canonical: "/contact",
  },
};

export default async function ContactPage() {
  const contact = await getSiteContact();

  const hasAnyChannel =
    contact.whatsappUrl ||
    contact.email ||
    contact.phone ||
    contact.address ||
    contact.instagramUrl ||
    contact.facebookUrl;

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

              <span className="text-[#18231e]">Contact</span>
            </div>

            <h1 className="mt-4 font-serif text-[2.6rem] leading-none tracking-[-0.03em] text-[#18231e] sm:text-[3.4rem]">
              Contact
            </h1>

            <p className="mt-4 max-w-[560px] font-sans text-[13px] leading-6 text-[#657069] sm:text-[14px]">
              Bulk orders, custom printed cups or a quick question &mdash; send
              it here and we&apos;ll reply within one business day.
            </p>
          </div>
        </section>

        {!hasAnyChannel ? (
          <div className="mx-auto max-w-[1680px] px-5 py-24 text-center sm:px-8 lg:px-12 xl:px-16">
            <p className="text-[9px] font-medium uppercase tracking-[0.25em] text-[#b9461a]">
              Coming Soon
            </p>

            <h2 className="mt-4 font-serif text-3xl tracking-[-0.03em] text-[#18231e]">
              We&apos;re setting up our contact channels.
            </h2>

            <p className="mt-2 text-[13px] text-[#657069]">
              Check back shortly, or explore the collection in the meantime.
            </p>

            <Link
              href="/shop"
              className="mt-6 inline-block border-b border-[#18231e]/30 pb-1 text-[10px] font-medium uppercase tracking-[0.18em] text-[#18231e]"
            >
              Explore the Shop
            </Link>
          </div>
        ) : (
          <section className="px-5 py-14 sm:px-8 md:py-16 lg:px-12 xl:px-16">
            <div className="mx-auto grid max-w-[1680px] gap-14 lg:grid-cols-[1fr_380px] lg:gap-20">
              {/* FORM */}
              <div>
                <h2 className="font-serif text-2xl tracking-[-0.02em] text-[#18231e]">
                  Send us a message
                </h2>

                <p className="mt-2 max-w-[480px] text-[13px] leading-6 text-[#657069]">
                  Fill this in and it&apos;ll open as a WhatsApp message to
                  our team — quicker than email, and you&apos;ll hear back
                  from a real person.
                </p>

                <div className="mt-8 max-w-[480px]">
                  <EnquiryForm defaultType="contact" />
                </div>
              </div>

              {/* CHANNELS */}
              <aside className="h-fit border border-[#dfe2d9] bg-[#f6f2e9] p-7">
                <h2 className="font-serif text-lg text-[#18231e]">
                  Get in Touch
                </h2>

                <div className="mt-6 space-y-5">
                  {contact.whatsappUrl && (
                    <a
                      href={contact.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-start gap-3 text-[13px] text-[#171717] transition-colors hover:text-[#18231e]"
                    >
                      <span className="mt-0.5 shrink-0 text-[#18231e]">
                        <WhatsAppIcon size={17} />
                      </span>
                      <span>
                        <span className="block text-[10px] uppercase tracking-[0.1em] text-[#657069]">
                          WhatsApp
                        </span>
                        Chat with us directly
                      </span>
                    </a>
                  )}

                  {contact.email && (
                    <a
                      href={`mailto:${contact.email}`}
                      className="flex items-start gap-3 text-[13px] text-[#171717] transition-colors hover:text-[#18231e]"
                    >
                      <Mail
                        size={17}
                        strokeWidth={1.5}
                        className="mt-0.5 shrink-0 text-[#18231e]"
                      />
                      <span>
                        <span className="block text-[10px] uppercase tracking-[0.1em] text-[#657069]">
                          Email
                        </span>
                        {contact.email}
                      </span>
                    </a>
                  )}

                  {contact.phone && (
                    <a
                      href={`tel:${contact.phone}`}
                      className="flex items-start gap-3 text-[13px] text-[#171717] transition-colors hover:text-[#18231e]"
                    >
                      <Phone
                        size={17}
                        strokeWidth={1.5}
                        className="mt-0.5 shrink-0 text-[#18231e]"
                      />
                      <span>
                        <span className="block text-[10px] uppercase tracking-[0.1em] text-[#657069]">
                          Phone
                        </span>
                        {contact.phone}
                      </span>
                    </a>
                  )}

                  {contact.address && (
                    <div className="flex items-start gap-3 text-[13px] text-[#171717]">
                      <MapPin
                        size={17}
                        strokeWidth={1.5}
                        className="mt-0.5 shrink-0 text-[#18231e]"
                      />
                      <span>
                        <span className="block text-[10px] uppercase tracking-[0.1em] text-[#657069]">
                          Showroom
                        </span>
                        {contact.address}
                      </span>
                    </div>
                  )}

                  {(contact.instagramUrl || contact.facebookUrl) && (
                    <div className="border-t border-[#dfe2d9] pt-5">
                      <span className="block text-[10px] uppercase tracking-[0.1em] text-[#657069]">
                        Follow Along
                      </span>

                      <div className="mt-3 flex items-center gap-3">
                        {contact.instagramUrl && (
                          <a
                            href={contact.instagramUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#dfe2d9] text-[#18231e] transition-colors hover:border-[#18231e]"
                            aria-label="Instagram"
                          >
                            <InstagramIcon />
                          </a>
                        )}

                        {contact.facebookUrl && (
                          <a
                            href={contact.facebookUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#dfe2d9] text-[#18231e] transition-colors hover:border-[#18231e]"
                            aria-label="Facebook"
                          >
                            <FacebookIcon />
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </aside>
            </div>
          </section>
        )}
      </main>

      <Footer />
    </>
  );
}

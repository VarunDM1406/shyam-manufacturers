import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { getSiteContact } from "@/lib/site-contact";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Shyam Manufacturers collects, uses and protects your personal information.",
  alternates: {
    canonical: "/privacy",
  },
};

const LAST_UPDATED = "21 September 2026";

export default async function PrivacyPolicyPage() {
  const contact = await getSiteContact();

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

              <span className="text-[#18231e]">Privacy Policy</span>
            </div>

            <h1 className="mt-4 font-serif text-[2.6rem] leading-none tracking-[-0.03em] text-[#18231e] sm:text-[3.4rem]">
              Privacy Policy
            </h1>

            <p className="mt-4 max-w-[560px] font-sans text-[13px] leading-6 text-[#657069] sm:text-[14px]">
              Last updated {LAST_UPDATED}
            </p>
          </div>
        </section>

        {/* CONTENT */}
        <section className="px-5 py-14 sm:px-8 md:py-16 lg:px-12 xl:px-16">
          <div className="mx-auto max-w-[820px]">
            <p className="text-[14px] leading-7 text-[#657069]">
              Shyam Manufacturers (&ldquo;we&rdquo;, &ldquo;us&rdquo;,
              &ldquo;our&rdquo;) respects your privacy and is committed to
              protecting the personal information you share with us. This
              Privacy Policy explains what information we collect, how we
              use it, and the choices you have. By using our website or
              placing an order with us, you agree to the practices
              described here.
            </p>

            <div className="mt-12 space-y-10">
              <div>
                <h2 className="font-serif text-xl tracking-[-0.01em] text-[#18231e] sm:text-2xl">
                  1. Information We Collect
                </h2>

                <p className="mt-3 text-[14px] leading-7 text-[#657069]">
                  We collect information you provide directly to us, and
                  information generated automatically when you use our
                  website:
                </p>

                <ul className="mt-3 list-disc space-y-2 pl-5 text-[14px] leading-7 text-[#657069]">
                  <li>
                    <span className="font-medium text-[#171717]">
                      Account and order details
                    </span>{" "}
                    — name, email address, phone number, shipping and
                    billing address, and order history.
                  </li>
                  <li>
                    <span className="font-medium text-[#171717]">
                      Communications
                    </span>{" "}
                    — messages you send us via WhatsApp, email, our
                    contact form, or social media.
                  </li>
                  <li>
                    <span className="font-medium text-[#171717]">
                      Payment information
                    </span>{" "}
                    — this website does not take card, UPI or
                    net-banking payments. Payment is arranged directly
                    with us over WhatsApp after you place an order, so
                    we never see or store your card or banking
                    credentials on the site.
                  </li>
                  <li>
                    <span className="font-medium text-[#171717]">
                      Usage data
                    </span>{" "}
                    — pages you visit, items you view, and
                    general device/browser information, collected through
                    cookies and similar technologies.
                  </li>
                </ul>
              </div>

              <div>
                <h2 className="font-serif text-xl tracking-[-0.01em] text-[#18231e] sm:text-2xl">
                  2. How We Use Your Information
                </h2>

                <ul className="mt-3 list-disc space-y-2 pl-5 text-[14px] leading-7 text-[#657069]">
                  <li>To process, fulfil and deliver your orders.</li>
                  <li>
                    To communicate with you about your order, account, or
                    enquiries you raise with us.
                  </li>
                  <li>
                    To improve our website, products and customer
                    experience.
                  </li>
                  <li>
                    To send you updates about new collections, offers or
                    promotions — only where you&apos;ve opted in, and you
                    can unsubscribe at any time.
                  </li>
                  <li>
                    To detect, prevent and address fraud, abuse or
                    security issues.
                  </li>
                  <li>
                    To comply with applicable legal and regulatory
                    obligations.
                  </li>
                </ul>
              </div>

              <div>
                <h2 className="font-serif text-xl tracking-[-0.01em] text-[#18231e] sm:text-2xl">
                  3. Sharing Your Information
                </h2>

                <p className="mt-3 text-[14px] leading-7 text-[#657069]">
                  We do not sell your personal information. We share it
                  only where necessary to run our business:
                </p>

                <ul className="mt-3 list-disc space-y-2 pl-5 text-[14px] leading-7 text-[#657069]">
                  <li>
                    With courier and logistics partners, to deliver your
                    order.
                  </li>
                  <li>
                    With WhatsApp (Meta), when you choose to confirm
                    your order or contact us there — messages there are
                    subject to WhatsApp&apos;s own privacy policy.
                  </li>
                  <li>
                    With service providers who help us operate the
                    website (hosting, analytics, customer support tools),
                    bound by confidentiality obligations.
                  </li>
                  <li>
                    Where required by law, regulation, or a valid request
                    from a public authority.
                  </li>
                </ul>
              </div>

              <div id="cookies">
                <h2 className="font-serif text-xl tracking-[-0.01em] text-[#18231e] sm:text-2xl">
                  4. Cookies &amp; Analytics
                </h2>

                <p className="mt-3 text-[14px] leading-7 text-[#657069]">
                  We keep this to a minimum:
                </p>

                <ul className="mt-3 list-disc space-y-2 pl-5 text-[14px] leading-7 text-[#657069]">
                  <li>
                    <span className="font-medium text-[#171717]">
                      Essential (always on)
                    </span>{" "}
                    — a sign-in session cookie so you stay logged in, your
                    bag stored on your own device, and a note
                    of your cookie choice. The site can&apos;t work without
                    these, so they can&apos;t be switched off.
                  </li>
                  <li>
                    <span className="font-medium text-[#171717]">
                      Site analytics
                    </span>{" "}
                    — we use Vercel Web Analytics and Speed Insights to
                    understand traffic and page performance. They don&apos;t
                    use cookies and don&apos;t follow you across other
                    websites.
                  </li>
                  <li>
                    <span className="font-medium text-[#171717]">
                      Optional analytics cookies
                    </span>{" "}
                    — if we enable Google Analytics, it only loads after you
                    choose Accept in the cookie notice. Choosing Decline
                    (or never choosing) keeps it off.
                  </li>
                </ul>

                <p className="mt-3 text-[14px] leading-7 text-[#657069]">
                  You can change your choice at any time using the
                  &ldquo;Cookies&rdquo; link at the bottom of any page, and
                  you can also clear or block cookies in your browser
                  settings (some features, like staying signed in, will stop
                  working).
                </p>
              </div>

              <div>
                <h2 className="font-serif text-xl tracking-[-0.01em] text-[#18231e] sm:text-2xl">
                  5. Data Security
                </h2>

                <p className="mt-3 text-[14px] leading-7 text-[#657069]">
                  We use reasonable technical and organisational measures
                  to protect your personal information against
                  unauthorised access, loss, or misuse. No method of
                  transmission or storage over the internet is completely
                  secure, and we cannot guarantee absolute security.
                </p>
              </div>

              <div>
                <h2 className="font-serif text-xl tracking-[-0.01em] text-[#18231e] sm:text-2xl">
                  6. Data Retention
                </h2>

                <p className="mt-3 text-[14px] leading-7 text-[#657069]">
                  We retain your personal information for as long as your
                  account is active or as needed to fulfil orders, resolve
                  disputes, and comply with our legal obligations, after
                  which it is deleted or anonymised.
                </p>
              </div>

              <div>
                <h2 className="font-serif text-xl tracking-[-0.01em] text-[#18231e] sm:text-2xl">
                  7. Your Rights
                </h2>

                <p className="mt-3 text-[14px] leading-7 text-[#657069]">
                  You can ask us to access, correct, update or delete the
                  personal information we hold about you, and you can
                  opt out of marketing communications at any time. To
                  exercise any of these rights, reach out to us using the
                  details below.
                </p>
              </div>

              <div>
                <h2 className="font-serif text-xl tracking-[-0.01em] text-[#18231e] sm:text-2xl">
                  8. Children&apos;s Privacy
                </h2>

                <p className="mt-3 text-[14px] leading-7 text-[#657069]">
                  Our website is not directed at children under 18, and we
                  do not knowingly collect personal information from
                  them. If you believe a child has provided us with
                  personal information, please contact us and we will
                  remove it.
                </p>
              </div>

              <div>
                <h2 className="font-serif text-xl tracking-[-0.01em] text-[#18231e] sm:text-2xl">
                  9. Changes to This Policy
                </h2>

                <p className="mt-3 text-[14px] leading-7 text-[#657069]">
                  We may update this Privacy Policy from time to time to
                  reflect changes in our practices or for other
                  operational, legal or regulatory reasons. The updated
                  version will be posted on this page with a revised
                  &ldquo;Last updated&rdquo; date.
                </p>
              </div>

              <div>
                <h2 className="font-serif text-xl tracking-[-0.01em] text-[#18231e] sm:text-2xl">
                  10. Contact Us
                </h2>

                <p className="mt-3 text-[14px] leading-7 text-[#657069]">
                  If you have any questions about this Privacy Policy or
                  how we handle your information, please get in touch:
                </p>

                <ul className="mt-3 space-y-1.5 text-[14px] leading-7 text-[#171717]">
                  {contact.email && <li>Email: {contact.email}</li>}
                  {contact.phone && <li>Phone: {contact.phone}</li>}
                  {contact.address && <li>Address: {contact.address}</li>}
                  {contact.whatsappUrl && (
                    <li>
                      <a
                        href={contact.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#18231e] underline underline-offset-2"
                      >
                        Message us on WhatsApp
                      </a>
                    </li>
                  )}
                  <li>
                    Or use our{" "}
                    <Link
                      href="/contact"
                      className="text-[#18231e] underline underline-offset-2"
                    >
                      Contact page
                    </Link>
                    .
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

import type { Metadata, Viewport } from "next";
import { Manrope, Playfair_Display } from "next/font/google";

import "./globals.css";
import { cn } from "@/lib/utils";
import { CartProvider } from "@/features/cart/context/cart-context";
import { WishlistProvider } from "@/features/wishlist/context/wishlist-context";
import WhatsAppButton from "@/components/layout/WhatsAppButton";
import ConsentLoader from "@/components/consent/consent-loader";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-body",
});

// Kept the --font-cormorant variable name so existing font-serif styles pick it up.
const playfair = Playfair_Display({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

const isVercelProduction = process.env.VERCEL_ENV === "production";

const defaultDescription =
  "Food-safe paper cups made in Samana, Punjab for cafés, caterers and bulk orders across India.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Shyam Manufacturers",
    template: "%s | Shyam Manufacturers",
  },
  description: defaultDescription,
  keywords: [
    "paper cup manufacturer",
    "paper cup manufacturer Punjab",
    "paper cups Samana",
    "disposable paper cups",
    "bulk paper cups",
    "custom printed paper cups",
  ],
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/favicon.ico", sizes: "32x32" },
    ],
    apple: "/apple-touch-icon.png",
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    siteName: "Shyam Manufacturers",
    title: "Shyam Manufacturers",
    description: defaultDescription,
    url: siteUrl,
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
    title: "Shyam Manufacturers",
    description: defaultDescription,
    images: ["/assets/factory-hero.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#0F1A14",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn(
        manrope.variable,
        playfair.variable,
        "font-sans"
      )}
    >
      <body>
        <CartProvider>
          <WishlistProvider>
            {children}
            <WhatsAppButton />
            <ConsentLoader />
          </WishlistProvider>
        </CartProvider>

        {/* Vercel serves these scripts only on its own infrastructure —
            rendering them locally or on preview deploys just 404s. */}
        {isVercelProduction && (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        )}
      </body>
    </html>
  );
}
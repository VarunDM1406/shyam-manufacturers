import type { NextConfig } from "next";

let supabaseHost: string | null = null;

try {
  supabaseHost = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").hostname;
} catch {
  supabaseHost = null;
}

// HTTPS + HSTS are already enforced by Vercel (http -> 308 -> https), so
// only the headers Vercel doesn't set by default are added here. A full
// Content-Security-Policy is deliberately not included: it would have to
// allow Supabase, Vercel analytics and (optionally) Google Analytics, and
// a wrong CSP silently breaks pages — worth adding later with testing.
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=()",
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,

  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },

  images: {
    remotePatterns: supabaseHost
      ? [
          {
            protocol: "https",
            hostname: supabaseHost,
            pathname: "/storage/v1/object/public/**",
          },
        ]
      : [],
    // Uploaded product/collection/banner images rarely change once
    // published — cache the optimized versions for a month.
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },

  // Old shyammanufacturers.com URLs keep working after the move.
  async redirects() {
    return [
      { source: "/catalogue", destination: "/shop", permanent: true },
      { source: "/offers", destination: "/", permanent: true },
    ];
  },

  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;

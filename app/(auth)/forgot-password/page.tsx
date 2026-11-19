import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";

import ForgotPasswordForm from "@/features/auth/components/forgot-password-form";

type Props = {
  searchParams: Promise<{
    error?: string;
  }>;
};

export const metadata: Metadata = {
  title: "Reset Password",
  robots: { index: false, follow: false },
};

export default async function ForgotPasswordPage({
  searchParams,
}: Props) {
  const params = await searchParams;
  const expired = params.error === "expired";

  return (
    <main className="flex min-h-screen bg-[#fffdf8]">
      {/* LEFT — editorial image panel */}
      <div className="relative hidden w-1/2 overflow-hidden bg-[#0f1a14] lg:block">
        <img src="/assets/factory-hero.png" alt="" className="absolute inset-0 h-full w-full object-cover opacity-80" />

        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/30" />

        <div className="relative flex h-full flex-col justify-between p-12 xl:p-16">
          <Link
            href="/"
            className="flex items-center gap-3"
          >
            <Image
              src="/assets/logo.png"
              alt=""
              width={44}
              height={44}
              className="rounded-full object-cover"
            />

            <span className="font-serif text-[19px] tracking-[-0.02em] text-white">
              Shyam Manufacturers
            </span>
          </Link>

          <blockquote className="max-w-[440px]">
            <p className="font-serif text-[2.2rem] leading-[1.1] tracking-[-0.02em] text-white xl:text-[2.6rem]">
              Locked out?
              <br />
              <em>We&apos;ll fix that.</em>
            </p>

            <p className="mt-4 text-[13px] leading-6 text-white/85">
              A reset link will be in your inbox in a moment.
            </p>
          </blockquote>
        </div>
      </div>

      {/* RIGHT — form panel */}
      <div className="flex w-full flex-col items-center justify-center px-6 py-16 lg:w-1/2 lg:px-12">
        <Link
          href="/"
          className="mb-10 flex items-center gap-3 lg:hidden"
        >
          <Image
            src="/assets/logo.png"
            alt=""
            width={44}
            height={44}
            className="rounded-full object-cover"
          />

          <span className="font-serif text-[19px] tracking-[-0.02em] text-[#18231e]">
            Shyam Manufacturers
          </span>
        </Link>

        {expired && (
          <div className="mb-6 w-full max-w-md rounded-sm border border-[#b42318]/25 bg-[#b42318]/5 p-4 text-center text-[13px] text-[#b42318]">
            That reset link has expired or already been used. Request a
            new one below.
          </div>
        )}

        <ForgotPasswordForm />
      </div>
    </main>
  );
}

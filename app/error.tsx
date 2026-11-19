"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-6 py-24 text-center">
      <div className="max-w-[520px]">
        <p className="text-[9px] font-medium uppercase tracking-[0.3em] text-[#b9461a]">
          Something went wrong
        </p>

        <h1 className="mt-4 font-serif text-[2.4rem] leading-[1.05] tracking-[-0.03em] text-[#18231e] sm:text-[3rem]">
          We hit a <em>snag.</em>
        </h1>

        <p className="mt-5 text-[14px] leading-7 text-[#657069]">
          Something unexpected happened on our side. Please try again — if it
          keeps happening, message us on WhatsApp and we&apos;ll sort it out.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <button
            type="button"
            onClick={reset}
            className="bg-[#18231e] px-8 py-3.5 text-[11px] font-medium uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#0f1a14]"
          >
            Try Again
          </button>

          <Link
            href="/"
            className="border border-[#18231e]/30 px-8 py-3.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#18231e] transition-colors hover:border-[#18231e]"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}

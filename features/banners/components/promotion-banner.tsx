import Link from "next/link";

import type { Banner } from "../types/banner";
import SmartImage from "@/components/ui/smart-image";

type Props = {
  banner: Banner;
};

export default function PromotionBanner({ banner }: Props) {
  return (
    <section className="bg-white px-5 py-10 sm:px-8 md:py-14 lg:px-12 xl:px-16">
      <div className="mx-auto max-w-[1680px]">
        <div className="relative overflow-hidden rounded-[2px]">
          <div className="relative h-[220px] w-full sm:h-[280px] md:h-[320px]">
            {banner.mobile_image_url && (
              <SmartImage
                src={banner.mobile_image_url}
                alt=""
                sizes="100vw"
                className="object-cover md:hidden"
              />
            )}

            <SmartImage
              src={banner.image_url}
              alt=""
              sizes="(min-width: 1680px) 1680px, 100vw"
              className={`object-cover ${
                banner.mobile_image_url ? "hidden md:block" : ""
              }`}
            />
          </div>

          <div className="absolute inset-0 bg-black/35" />

          <div className="absolute inset-0 flex flex-col items-start justify-center gap-3 px-8 sm:px-12 md:px-16">
            {banner.title && (
              <h2 className="max-w-[560px] font-serif text-3xl leading-tight tracking-[-0.02em] text-white sm:text-4xl">
                {banner.title}
              </h2>
            )}

            {banner.subtitle && (
              <p className="max-w-[480px] text-[13px] leading-6 text-white/85">
                {banner.subtitle}
              </p>
            )}

            {banner.button_link && banner.button_text && (
              <Link
                href={banner.button_link}
                className="mt-2 inline-flex bg-white px-6 py-3 text-[11px] font-medium uppercase tracking-[0.18em] text-[#18231e] transition-colors hover:bg-[#f6f2e9]"
              >
                {banner.button_text}
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import SmartImage from "@/components/ui/smart-image";

type ProductCardProps = {
  product: {
    id: string;
    name: string;
    slug: string;
    price: number | string;
    compare_at_price?: number | string | null;
    short_description?: string | null;
    brand?: string | null;
    is_best_seller?: boolean | null;
    is_new_arrival?: boolean | null;
    is_active?: boolean | null;
    stock_quantity?: number | null;
    product_images?: {
      id?: string;
      image_url: string;
      alt_text?: string | null;
      is_primary?: boolean | null;
      display_order?: number | null;
    }[];
  };
};

export default function ProductCard({ product }: ProductCardProps) {
  const [activeImage, setActiveImage] = useState(0);


  const images = Array.isArray(product.product_images)
    ? product.product_images
    : [];

  const sortedImages = [...images].sort(
    (a, b) =>
      (a.display_order ?? 0) -
      (b.display_order ?? 0)
  );

  const primaryImage =
    sortedImages.find((image) => image.is_primary) ??
    sortedImages[0];

  const price = Number(product.price);

  const comparePrice =
    product.compare_at_price != null
      ? Number(product.compare_at_price)
      : null;

  const hasDiscount =
    comparePrice !== null && comparePrice > price;

  const isOutOfStock =
    product.stock_quantity !== undefined &&
    product.stock_quantity !== null &&
    product.stock_quantity <= 0;

  const displayedImage =
    sortedImages[activeImage] ?? primaryImage;

  return (
    <article className="group min-w-0">

      {/* IMAGE */}
      <div className="relative">

        <Link
          href={`/products/${product.slug}`}
          className="block"
        >
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[2px] bg-[#efede7]">

            {displayedImage?.image_url ? (
              <SmartImage
                src={displayedImage.image_url}
                alt={
                  displayedImage.alt_text ||
                  product.name
                }
                sizes="(min-width: 1536px) 25vw, (min-width: 768px) 33vw, 50vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-neutral-400">
                Image coming soon
              </div>
            )}

            {/* BADGES */}
            <div className="absolute left-4 top-4 flex flex-col items-start gap-1.5">
              {product.is_best_seller && (
                <span className="bg-[#18231e] px-2.5 py-[5px] text-[8px] font-medium uppercase tracking-[0.2em] text-white">
                  Bestseller
                </span>
              )}

              {product.is_new_arrival && (
                <span className="bg-white/95 px-2.5 py-[5px] text-[8px] font-medium uppercase tracking-[0.2em] text-[#18231e]">
                  New
                </span>
              )}

              {hasDiscount && (
                <span className="bg-white/95 px-2.5 py-[5px] text-[8px] font-medium uppercase tracking-[0.2em] text-[#18231e]">
                  Sale
                </span>
              )}
            </div>

            {/* IMAGE DOTS */}
            {sortedImages.length > 1 && (
              <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-1.5">
                {sortedImages.map((_, index) => (
                  <button
                    key={index}
                    type="button"
                    aria-label={`View image ${index + 1}`}
                    onClick={(event) => {
                      event.preventDefault();
                      event.stopPropagation();
                      setActiveImage(index);
                    }}
                    className={`h-1.5 w-1.5 rounded-full border border-white transition-all ${
                      index === activeImage
                        ? "bg-white"
                        : "bg-white/40"
                    }`}
                  />
                ))}
              </div>
            )}

          </div>
        </Link>
      </div>

      {/* PRODUCT INFO */}
      <div className="relative pt-5">

        <Link
          href={`/products/${product.slug}`}
          className="block"
        >

          {/* NAME */}
          <h3 className="text-[13px] font-normal leading-[1.5] tracking-[0.01em] text-[#171717]">
            {product.name}
          </h3>

          {/* PRICE */}
          <div className="mt-2 flex items-baseline gap-2.5">
            <span className="text-[14px] font-semibold tracking-[-0.01em] text-[#171717]">
              {price > 0 ? `From ₹${price.toLocaleString("en-IN")} / carton` : "Price on request"}
            </span>

            {hasDiscount && (
              <span className="text-[12px] text-neutral-500 line-through">
                ₹{comparePrice!.toLocaleString("en-IN")}
              </span>
            )}
          </div>

          {isOutOfStock && (
            <p className="mt-2 text-[8px] font-medium uppercase tracking-[0.18em] text-neutral-400">
              Out of stock
            </p>
          )}
        </Link>

      </div>
    </article>
  );
}
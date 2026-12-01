"use client";

import { getWhatsAppUrl } from "@/lib/whatsapp";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Minus,
  Plus,
  Share2,
  ShoppingBag,
  Truck,
} from "lucide-react";

import { useCart } from "@/features/cart/context/cart-context";
import { useShippingConfig } from "@/features/settings/hooks/use-shipping-config";
import SmartImage from "@/components/ui/smart-image";

type ProductDetailProps = {
  product: {
    id: string;
    name: string;
    slug: string;
    sku?: string | null;
    short_description: string | null;
    description: string | null;
    fabric?: string | null;
    care_instructions?: string | null;
    price: number | string;
    compare_at_price?: number | string | null;
    stock_quantity?: number | null;
    is_active: boolean;
    is_featured: boolean;
    is_new_arrival?: boolean | null;
    is_best_seller?: boolean | null;
    min_order_cartons?: number | null;

    product_images?: {
      id: string;
      image_url: string;
      alt_text?: string | null;
      is_primary?: boolean | null;
      display_order?: number | null;
    }[];

    product_variants?: {
      id: string;
      sku: string;
      size?: string | null;
      color?: string | null;
      price: number | string;
      stock_quantity: number;
      cups_per_carton?: number | null;
      display_order?: number | null;
      is_active?: boolean | null;
    }[];
  };
};

export default function ProductDetail({
  product,
}: ProductDetailProps) {
  const router = useRouter();
  const { addItem } = useCart();
  const { shippingCharge, freeShippingThreshold } = useShippingConfig();

  const images = useMemo(() => {
    return [...(product.product_images ?? [])].sort(
      (a, b) =>
        (a.display_order ?? 0) -
        (b.display_order ?? 0)
    );
  }, [product.product_images]);

  // Variants are an optional, per-product layer on top of the product's
  // own price/stock — most products have none, since there's no admin UI
  // to create them yet. When present, they override price/stock/SKU for
  // the selected size/color; compare-at price always comes from the
  // product itself, since variants don't carry their own MRP.
  const activeVariants = useMemo(
    () =>
      (product.product_variants ?? [])
        .filter((variant) => variant.is_active !== false)
        .sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0)),
    [product.product_variants]
  );

  const hasVariants = activeVariants.length > 0;

  const [selectedImage, setSelectedImage] = useState(
    images.find((image) => image.is_primary) ??
      images[0] ??
      null
  );

  const [selectedVariantId, setSelectedVariantId] =
    useState<string | null>(
      activeVariants[0]?.id ?? null
    );

  // Sold in cartons; never below the product's minimum order.
  const minOrder = Math.max(1, Number(product.min_order_cartons ?? 1));
  const [quantity, setQuantity] = useState(minOrder);
  const [added, setAdded] = useState(false);
  const [shared, setShared] = useState(false);

  const selectedVariant = hasVariants
    ? activeVariants.find(
        (variant) => variant.id === selectedVariantId
      ) ?? activeVariants[0]
    : null;

  const price = selectedVariant
    ? Number(selectedVariant.price)
    : Number(product.price);

  const compareAtPrice = product.compare_at_price
    ? Number(product.compare_at_price)
    : null;

  const hasDiscount =
    compareAtPrice !== null && compareAtPrice > price;

  const discountPercent = hasDiscount
    ? Math.round((1 - price / compareAtPrice!) * 100)
    : null;

  const inventory = selectedVariant
    ? Number(selectedVariant.stock_quantity)
    : Number(product.stock_quantity ?? 0);

  const isOutOfStock = inventory <= 0;
  // Price 0 = not set yet in the admin: show "Price on request" and send
  // buyers to WhatsApp instead of the cart.
  const priceOnRequest = price <= 0;
  const enquiryUrl = getWhatsAppUrl(
    `Hi! I'd like the price for the ${product.name} paper cup.`
  );

  const activeSku = selectedVariant?.sku ?? product.sku ?? null;
  const cupsPerCarton = selectedVariant?.cups_per_carton ?? null;
  const quoteUrl = `/quote?product=${encodeURIComponent(product.name)}${
    selectedVariant?.size ? `&size=${encodeURIComponent(selectedVariant.size)}` : ""
  }`;

  function variantLabel(variant: NonNullable<
    typeof selectedVariant
  >) {
    const parts = [variant.size].filter(Boolean);
    return parts.length > 0 ? parts.join(" / ") : variant.sku;
  }

  function handleAddToCart() {
    if (isOutOfStock || priceOnRequest) return;

    addItem({
      id: selectedVariant?.id ?? product.id,
      productId: product.id,
      variantId: selectedVariant?.id ?? null,
      name: product.name,
      sku: activeSku ?? undefined,
      size: selectedVariant?.size ?? null,
      color: selectedVariant?.color ?? null,
      price,
      quantity,
      image: selectedImage?.image_url ?? null,
    });

    setAdded(true);

    setTimeout(() => {
      setAdded(false);
    }, 2000);
  }

  function handleBuyNow() {
    if (isOutOfStock || priceOnRequest) return;

    addItem({
      id: selectedVariant?.id ?? product.id,
      productId: product.id,
      variantId: selectedVariant?.id ?? null,
      name: product.name,
      sku: activeSku ?? undefined,
      size: selectedVariant?.size ?? null,
      color: selectedVariant?.color ?? null,
      price,
      quantity,
      image: selectedImage?.image_url ?? null,
    });

    router.push("/checkout");
  }


  async function handleShare() {
    const url =
      typeof window !== "undefined" ? window.location.href : "";

    if (navigator.share) {
      try {
        await navigator.share({ title: product.name, url });
        return;
      } catch {
        // user cancelled or share failed — fall through to copy
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setShared(true);
      setTimeout(() => setShared(false), 2000);
    } catch {
      // clipboard unavailable — nothing more we can do silently
    }
  }

  function decreaseQuantity() {
    setQuantity((current) =>
      Math.max(minOrder, current - 1)
    );
  }

  function increaseQuantity() {
    setQuantity((current) =>
      Math.min(Math.max(minOrder, inventory), current + 1)
    );
  }

  return (
    <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
      {/* Images */}
      <div>
        <div className="relative aspect-[4/5] overflow-hidden rounded-[2px] bg-[#efede7]">
          {selectedImage?.image_url ? (
            <SmartImage
              src={selectedImage.image_url}
              alt={
                selectedImage.alt_text ||
                product.name
              }
              sizes="(min-width: 1024px) 50vw, 100vw"
              priority
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-[13px] text-[#657069]">
              No Image
            </div>
          )}
        </div>

        {images.length > 1 && (
          <div className="mt-4 grid grid-cols-5 gap-3">
            {images.map((image, imageIndex) => {
              const isSelected =
                selectedImage?.id === image.id;

              return (
                <button
                  key={image.id}
                  type="button"
                  onClick={() =>
                    setSelectedImage(image)
                  }
                  className={`relative aspect-square overflow-hidden rounded-[2px] border transition-colors ${
                    isSelected
                      ? "border-[#18231e]"
                      : "border-[#dfe2d9] hover:border-[#18231e]/40"
                  }`}
                >
                  <SmartImage
                    src={image.image_url}
                    alt={
                      image.alt_text ||
                      `${product.name} — photo ${imageIndex + 1} of ${images.length}`
                    }
                    sizes="(min-width: 1024px) 10vw, 20vw"
                    className="object-cover"
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Product information */}
      <div className="flex flex-col">
        <div>
          {/* BADGES */}
          {(product.is_best_seller ||
            product.is_new_arrival ||
            hasDiscount ||
            product.is_featured) && (
            <div className="flex flex-wrap gap-1.5">
              {product.is_best_seller && (
                <span className="bg-[#18231e] px-2.5 py-1 text-[8px] font-medium uppercase tracking-[0.2em] text-white">
                  Bestseller
                </span>
              )}

              {product.is_new_arrival && (
                <span className="border border-[#18231e]/30 px-2.5 py-1 text-[8px] font-medium uppercase tracking-[0.2em] text-[#18231e]">
                  New
                </span>
              )}

              {hasDiscount && (
                <span className="border border-[#18231e]/30 px-2.5 py-1 text-[8px] font-medium uppercase tracking-[0.2em] text-[#18231e]">
                  Sale
                </span>
              )}

              {product.is_featured && (
                <span className="bg-[#b9461a] px-2.5 py-1 text-[8px] font-medium uppercase tracking-[0.2em] text-white">
                  Featured
                </span>
              )}
            </div>
          )}

          <div className="mt-4 flex items-start justify-between gap-4">
            <h1 className="font-serif text-3xl tracking-[-0.03em] text-[#18231e] sm:text-4xl">
              {product.name}
            </h1>

            <button
              type="button"
              onClick={handleShare}
              aria-label="Share this piece"
              className="mt-1 flex shrink-0 items-center gap-1.5 text-[10px] uppercase tracking-[0.1em] text-[#657069] transition-colors hover:text-[#18231e]"
            >
              <Share2 size={15} strokeWidth={1.5} />
              {shared ? "Copied" : "Share"}
            </button>
          </div>

          {product.short_description && (
            <p className="mt-4 text-[14px] leading-7 text-[#657069]">
              {product.short_description}
            </p>
          )}
        </div>

        {/* Price */}
        <div className="mt-6 flex items-baseline gap-3">
          <span className="text-[22px] font-semibold tracking-[-0.01em] text-[#171717]">
            {priceOnRequest ? "Price on request" : `₹${price.toLocaleString("en-IN")}`}
          </span>

          {!priceOnRequest && (
            <span className="text-[13px] text-[#657069]">
              per carton
              {cupsPerCarton
                ? ` · ${cupsPerCarton.toLocaleString("en-IN")} cups (₹${(price / cupsPerCarton).toFixed(2)}/cup)`
                : ""}
            </span>
          )}

          {hasDiscount && (
            <>
              <span className="text-[16px] text-neutral-500 line-through">
                ₹
                {compareAtPrice!.toLocaleString(
                  "en-IN"
                )}
              </span>

              <span className="text-[12px] font-medium text-[#18231e]">
                {discountPercent}% off
              </span>
            </>
          )}
        </div>

        {/* Variant selector */}
        {hasVariants && (
          <div className="mt-8">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[11px] font-medium uppercase tracking-[0.1em] text-[#18231e]">
                Cup size
              </span>

              {activeSku && (
                <span className="text-[11px] text-[#657069]">
                  SKU: {activeSku}
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-3">
              {activeVariants.map((variant) => {
                const selected =
                  variant.id ===
                  selectedVariant?.id;

                // Dim priced sizes that are out of stock, but keep every size
                // clickable so buyers can still see it and ask for a quote.
                const unavailable =
                  Number(variant.price) > 0 &&
                  Number(variant.stock_quantity) <= 0;

                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => {
                      setSelectedVariantId(
                        variant.id
                      );
                      setQuantity(minOrder);
                    }}
                    className={`border px-4 py-3 text-[13px] transition-colors ${
                      selected
                        ? "border-[#18231e] bg-[#18231e] text-white"
                        : "border-[#dfe2d9] bg-white text-[#171717] hover:border-[#18231e]"
                    } ${
                      unavailable ? "opacity-50" : ""
                    }`}
                  >
                    {variantLabel(variant)}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Stock */}
        <div className={priceOnRequest ? "hidden" : "mt-5"}>
          {isOutOfStock ? (
            <p className="text-[12px] font-medium uppercase tracking-[0.1em] text-[#b42318]">
              Out of stock
            </p>
          ) : inventory <= 5 ? (
            <p className="text-[12px] font-medium uppercase tracking-[0.1em] text-[#b9461a]">
              Only {inventory} cartons left
            </p>
          ) : (
            <p className="text-[12px] font-medium uppercase tracking-[0.1em] text-[#18231e]">
              In stock
            </p>
          )}
        </div>

        {priceOnRequest ? (
          <a
            href={enquiryUrl ?? "/contact"}
            target={enquiryUrl ? "_blank" : undefined}
            rel="noopener noreferrer"
            className="mt-6 flex w-full items-center justify-center bg-[#18231e] px-5 py-3 text-[11px] font-medium uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#0f1a14]"
          >
            Ask for price on WhatsApp
          </a>
        ) : (
          <>
        {/* Quantity + Add */}
        <div className="mt-6 flex gap-3">
          <div className="flex items-center border border-[#dfe2d9] bg-white">
            <button
              type="button"
              onClick={decreaseQuantity}
              disabled={isOutOfStock}
              className="p-3 text-[#18231e] transition-colors hover:bg-[#f6f2e9] disabled:opacity-40"
            >
              <Minus size={16} strokeWidth={1.5} />
            </button>

            <input
              type="number"
              inputMode="numeric"
              min={minOrder}
              max={inventory > 0 ? inventory : undefined}
              value={quantity}
              aria-label="Number of cartons"
              disabled={isOutOfStock}
              onChange={(event) => {
                const next = Math.floor(Number(event.target.value));
                if (Number.isFinite(next)) setQuantity(next);
              }}
              onBlur={() =>
                setQuantity((current) =>
                  Math.min(Math.max(minOrder, current), Math.max(minOrder, inventory))
                )
              }
              className="w-16 border-0 bg-transparent text-center text-[13px] font-medium text-[#171717] outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
            />

            <button
              type="button"
              onClick={increaseQuantity}
              disabled={
                isOutOfStock ||
                quantity >= inventory
              }
              className="p-3 text-[#18231e] transition-colors hover:bg-[#f6f2e9] disabled:opacity-40"
            >
              <Plus size={16} strokeWidth={1.5} />
            </button>
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            className="flex flex-1 items-center justify-center gap-2 bg-[#18231e] px-5 py-3 text-[11px] font-medium uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#0f1a14] disabled:cursor-not-allowed disabled:bg-neutral-300"
          >
            <ShoppingBag size={16} strokeWidth={1.5} />

            {added
              ? "Added to Cart"
              : isOutOfStock
                ? "Out of Stock"
                : "Add to Cart"}
          </button>
        </div>

        {!isOutOfStock && (
          <button
            type="button"
            onClick={handleBuyNow}
            className="mt-3 w-full border border-[#18231e] py-3 text-[11px] font-medium uppercase tracking-[0.18em] text-[#18231e] transition-colors hover:bg-[#18231e] hover:text-white"
          >
            Order Now
          </button>
        )}

          </>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[12px] text-[#657069]">
          <span>
            Minimum order: {minOrder} carton{minOrder === 1 ? "" : "s"}
          </span>
          <a
            href={quoteUrl}
            className="font-medium text-[#b9461a] underline underline-offset-4"
          >
            Need a bulk or custom-print quote?
          </a>
        </div>

        {/* Shipping note */}
        <div className="mt-5 flex items-center gap-2.5 text-[12px] text-[#657069]">
          <Truck size={16} strokeWidth={1.5} className="shrink-0" />
          {freeShippingThreshold > 0 ? (
            <>
              Free shipping on orders over ₹
              {freeShippingThreshold.toLocaleString("en-IN")}
            </>
          ) : shippingCharge === 0 ? (
            "Delivery across India — freight confirmed with your order"
          ) : (
            <>Shipping ₹{shippingCharge.toLocaleString("en-IN")}</>
          )}
        </div>

        {/* Description */}
        {product.description && (
          <div className="mt-10 border-t border-[#dfe2d9] pt-8">
            <h2 className="font-serif text-lg text-[#18231e]">
              Description
            </h2>

            <div className="mt-4 whitespace-pre-line text-[13px] leading-7 text-[#657069]">
              {product.description}
            </div>
          </div>
        )}

        {/* Material & Details */}
        {(product.fabric || product.care_instructions) && (
          <div className="mt-8 border-t border-[#dfe2d9] pt-6">
            <h2 className="text-[11px] font-medium uppercase tracking-[0.1em] text-[#18231e]">
              Material &amp; Details
            </h2>

            <div className="mt-4 space-y-3 text-[13px]">
              {product.fabric && (
                <div className="flex justify-between gap-6">
                  <span className="shrink-0 text-[#657069]">
                    Material
                  </span>

                  <span className="text-right text-[#171717]">
                    {product.fabric}
                  </span>
                </div>
              )}

              {product.care_instructions && (
                <div className="flex justify-between gap-6">
                  <span className="shrink-0 text-[#657069]">
                    Details
                  </span>

                  <span className="text-right text-[#171717]">
                    {product.care_instructions}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Product information */}
        <div className="mt-8 border-t border-[#dfe2d9] pt-6">
          <h2 className="text-[11px] font-medium uppercase tracking-[0.1em] text-[#18231e]">
            Product Information
          </h2>

          <div className="mt-4 space-y-3 text-[13px]">
            {activeSku && (
              <div className="flex justify-between">
                <span className="text-[#657069]">
                  SKU
                </span>

                <span className="text-[#171717]">
                  {activeSku}
                </span>
              </div>
            )}

            <div className="flex justify-between">
              <span className="text-[#657069]">
                Availability
              </span>

              <span className="text-[#171717]">
                {priceOnRequest
                  ? "On request"
                  : isOutOfStock
                  ? "Out of stock"
                  : "Available"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

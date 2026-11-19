import Image from "next/image";

const SUPABASE_ORIGIN = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").origin;
  } catch {
    return "";
  }
})();

// next/image only serves hosts whitelisted in next.config.ts. Admins can
// paste arbitrary URLs into banner/collection forms, so anything else
// falls back to a plain <img> instead of breaking the page.
function isOptimizable(src: string) {
  return (
    src.startsWith("/") ||
    (SUPABASE_ORIGIN !== "" &&
      src.startsWith(`${SUPABASE_ORIGIN}/storage/`))
  );
}

type Props = {
  src?: string | null;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
};

/**
 * Fills its nearest positioned ancestor (`relative` + a size) — a drop-in
 * for `<img className="h-full w-full object-cover">`. Resizes and converts
 * to modern formats when possible.
 */
export default function SmartImage({
  src,
  alt,
  sizes,
  className = "object-cover",
  priority = false,
}: Props) {
  if (!src) return null;

  if (isOptimizable(src)) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className={className}
      />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      className={`absolute inset-0 h-full w-full ${className}`}
    />
  );
}

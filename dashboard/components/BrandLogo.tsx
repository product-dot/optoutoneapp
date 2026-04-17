import Link from "next/link";

type BrandLogoProps = {
  /** Light pages: dark wordmark. `inverse`: light wordmark on dark footer / hero overlays. */
  variant?: "default" | "inverse";
  subtitle?: boolean;
  className?: string;
  href?: string;
};

/**
 * Lowercase wordmark — Attentive-style “cute” look comes from: all-lowercase,
 * rounded-friendly sans (Lexend), semibold (not heavy black), and simple geometry.
 */
export function BrandLogo({ variant = "default", subtitle = true, className = "", href = "/" }: BrandLogoProps) {
  const word =
    variant === "inverse"
      ? "text-white hover:text-oo-accent transition-colors"
      : "text-oo-slate hover:text-zinc-600 transition-colors";
  const sub = variant === "inverse" ? "text-zinc-400" : "text-zinc-500";

  return (
    <div className={`flex flex-col leading-none ${className}`}>
      <Link
        href={href}
        className={`font-sans text-[1.35rem] font-semibold lowercase tracking-tight ${word}`}
      >
        optoutone
      </Link>
      {subtitle ? (
        <span className={`mt-1 text-[10px] font-medium uppercase tracking-wide ${sub}`}>
          The Digital Guardian
        </span>
      ) : null}
    </div>
  );
}

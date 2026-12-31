import { useEffect, useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import Media from "@/components/kit/Media";
import {
  getAllianceMeta,
  getPlayerInitials,
} from "@/components/sections/testimonials/allianceMeta";

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export function AllianceEmblem({
  code,
  logoSrc,
  logoAlt,
  className,
}: {
  code: string;
  logoSrc?: string;
  logoAlt?: string;
  className?: string;
}) {
  const normalized = code.trim().toUpperCase();
  const trimmedLogo = logoSrc?.trim() ?? "";
  const [brokenSrc, setBrokenSrc] = useState<string | null>(null);

  useEffect(() => {
    setBrokenSrc(null);
  }, [trimmedLogo]);

  if (trimmedLogo && brokenSrc !== trimmedLogo) {
    const isDataUrl = trimmedLogo.startsWith("data:");
    const altText = logoAlt?.trim() || `${code.trim() || "Alliance"} logo`;
    if (isDataUrl) {
      return (
        <img
          src={trimmedLogo}
          alt={altText}
          onError={() => setBrokenSrc(trimmedLogo)}
          className={cn("size-6 shrink-0 rounded-[calc(var(--radius)-1px)] object-contain", className)}
        />
      );
    }
    return (
      <Media
        src={trimmedLogo}
        alt={altText}
        loading="lazy"
        decoding="async"
        onError={() => setBrokenSrc(trimmedLogo)}
        className={cn("size-6 shrink-0 rounded-[calc(var(--radius)-1px)] object-contain", className)}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={cn("size-6 shrink-0", className)}
    >
      {normalized === "SWRD" && (
        <>
          <path
            d="M20 3L34 10V21C34 28.5 27.9 34.4 20 37C12.1 34.4 6 28.5 6 21V10L20 3Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeOpacity="0.45"
          />
          <path
            d="M20 8L22.5 23L20 31L17.5 23L20 8Z"
            fill="currentColor"
            fillOpacity="0.9"
          />
          <path d="M13 22H27" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" />
          <path d="M20 31V34" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
        </>
      )}

      {normalized === "KOS" && (
        <>
          <path
            d="M7 13L13 18L20 9L27 18L33 13L31 28H9L7 13Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="miter"
            fill="currentColor"
            fillOpacity="0.14"
          />
          <path d="M11 32H29" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" />
          <circle cx="20" cy="21" r="2" fill="currentColor" />
        </>
      )}

      {normalized === "BOTH" && (
        <>
          <path
            d="M20 4L35 12.5V27.5L20 36L5 27.5V12.5L20 4Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeOpacity="0.5"
          />
          <path d="M11 16L20 11L29 16" stroke="currentColor" strokeWidth="1.8" />
          <path d="M11 23L20 18L29 23" stroke="currentColor" strokeWidth="1.8" />
          <path d="M14 28L20 24.5L26 28" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.7" />
        </>
      )}

      {normalized === "DVSW" && (
        <>
          <path
            d="M20 4L34 20L20 36L6 20L20 4Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeOpacity="0.55"
          />
          <path d="M20 4V36" stroke="currentColor" strokeWidth="1.3" strokeOpacity="0.45" />
          <path d="M6 20H34" stroke="currentColor" strokeWidth="1.3" strokeOpacity="0.45" />
          <path
            d="M20 11L26.5 20L20 29L13.5 20L20 11Z"
            fill="currentColor"
            fillOpacity="0.85"
          />
        </>
      )}

      {normalized === "FLGN" && (
        <>
          <path
            d="M6 12L20 20L34 12L29 24L20 34L11 24L6 12Z"
            stroke="currentColor"
            strokeWidth="1.5"
            fill="currentColor"
            fillOpacity="0.14"
          />
          <path d="M20 6L24 14L20 22L16 14L20 6Z" fill="currentColor" fillOpacity="0.9" />
          <path d="M12 21L20 27L28 21" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.75" />
        </>
      )}

      {!["SWRD", "KOS", "BOTH", "DVSW", "FLGN"].includes(normalized) && (
        <>
          <path
            d="M20 4L34 12V28L20 36L6 28V12L20 4Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeOpacity="0.6"
          />
          <path
            d="M20 11L28 15.6V24.4L20 29L12 24.4V15.6L20 11Z"
            fill="currentColor"
            fillOpacity="0.2"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <circle cx="20" cy="20" r="2.2" fill="currentColor" />
        </>
      )}
    </svg>
  );
}

export function PlayerAvatar({
  nickname,
  allianceCode,
  imageSrc,
  imageAlt,
  size = "md",
}: {
  nickname: string;
  allianceCode: string;
  imageSrc?: string;
  imageAlt?: string;
  size?: "sm" | "md" | "lg";
}) {
  const meta = getAllianceMeta(allianceCode);
  const initials = getPlayerInitials(nickname);
  const isDataUrl = Boolean(imageSrc && imageSrc.startsWith("data:"));

  const dimensions =
    size === "lg"
      ? "size-16 sm:size-[4.5rem]"
      : size === "sm"
        ? "size-11"
        : "size-14";

  const textSize =
    size === "lg"
      ? "text-[1.35rem]"
      : size === "sm"
        ? "text-[0.9rem]"
        : "text-[1.1rem]";

  const badgeSize =
    size === "lg"
      ? "size-7 -bottom-1 -right-1"
      : size === "sm"
        ? "size-5 -bottom-0.5 -right-0.5"
        : "size-6 -bottom-1 -right-1";

  return (
    <div className={cn("relative shrink-0", dimensions)}>
      {imageSrc ? (
        isDataUrl ? (
          <img
            src={imageSrc}
            alt={imageAlt ?? `${nickname} portrait`}
            className={cn(
              "size-full rounded-[var(--radius)] object-cover ring-1",
              meta.ringClass,
            )}
          />
        ) : (
          <Media
            src={imageSrc}
            alt={imageAlt ?? `${nickname} portrait`}
            loading="lazy"
            decoding="async"
            className={cn(
              "size-full rounded-[var(--radius)] object-cover ring-1",
              meta.ringClass,
            )}
          />
        )
      ) : (
        <div
          aria-hidden="true"
          className={cn(
            "relative flex size-full items-center justify-center overflow-hidden rounded-[var(--radius)] border bg-gradient-to-br from-muted via-background to-muted",
            meta.borderClass,
          )}
        >
          <div className={cn("pointer-events-none absolute inset-0 bg-gradient-to-br", meta.glowClass)} />
          <span
            className={cn(
              "relative font-[family-name:var(--font-heading)] uppercase tracking-[0.04em] text-foreground",
              textSize,
            )}
          >
            {initials}
          </span>
        </div>
      )}

      <span
        aria-hidden="true"
        className={cn(
          "absolute flex items-center justify-center rounded-full border border-background bg-muted p-0.5 shadow-sm",
          badgeSize,
          meta.accentClass,
        )}
      >
        <AllianceEmblem code={allianceCode} className="size-full" />
      </span>
    </div>
  );
}

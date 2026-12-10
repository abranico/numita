import React from "react";
import Link from "next/link";
import { NumitaMascot } from "./NumitaMascot";

interface BrandLogoProps {
  href?: string;
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
}

export function BrandLogo({
  href = "/",
  size = "md",
  showTagline = false,
}: BrandLogoProps) {
  const iconSize = size === "sm" ? 32 : size === "lg" ? 48 : 38;
  const textClass =
    size === "sm"
      ? "text-lg"
      : size === "lg"
      ? "text-2xl"
      : "text-xl";

  const content = (
    <span className="inline-flex items-center gap-2.5 group">
      <NumitaMascot
        mood="happy"
        size={iconSize}
        className="transition-transform duration-200 group-hover:scale-105"
      />
      <span className="flex flex-col leading-none">
        <span
          className={`font-extrabold tracking-tight text-[#1E242B] ${textClass}`}
        >
          Numita
        </span>
        {showTagline && (
          <span className="text-[11px] font-medium text-[#5C6672] mt-0.5">
            Lengua de Señas Argentina
          </span>
        )}
      </span>
    </span>
  );

  if (!href) return content;

  return (
    <Link href={href} className="inline-flex items-center">
      {content}
    </Link>
  );
}

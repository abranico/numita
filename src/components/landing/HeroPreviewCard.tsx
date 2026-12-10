"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Camera, Play, Sparkles, CheckCircle2 } from "lucide-react";
import { NumitaMascot } from "@/components/NumitaMascot";
import { SIGN_LIST, type SignId } from "@/lib/curriculum";

export function HeroPreviewCard() {
  const [activeSignId, setActiveSignId] = useState<SignId>("mama");
  const activeSign =
    SIGN_LIST.find((sign) => sign.id === activeSignId) ?? SIGN_LIST[0];

  return (
    <div className="relative">
      {/* Decorative warm organic shapes behind card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-6 -right-4 h-36 w-36 rounded-full bg-[#FEF6E4] blur-2xl opacity-90"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-8 -left-6 h-40 w-40 rounded-full bg-[#FFF0EC] blur-2xl opacity-90"
      />

      <div className="relative rounded-3xl border border-[#EDE6DC] bg-white p-6 sm:p-7 shadow-[0_20px_50px_-24px_rgba(30,36,43,0.14)]">
        {/* Top bar with mascot + unit header */}
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#EDE6DC]">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F5F0] px-3 py-1 text-xs font-semibold text-[#2B8A6E]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#2B8A6E]" />
              Unidad 1 · Disponible ahora
            </span>
            <h2 className="mt-2.5 text-xl font-extrabold tracking-tight text-[#1E242B]">
              Mi familia
            </h2>
            <p className="text-sm text-[#5C6672]">
              Primeros vínculos y el hogar en LSA
            </p>
          </div>
          <div className="shrink-0 animate-float">
            <NumitaMascot mood="waving" size={76} />
          </div>
        </div>

        {/* Interactive sign chips */}
        <div className="mt-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#5C6672]">
            Explorá las 4 señas de la unidad
          </p>
          <div
            className="mt-2.5 grid grid-cols-2 sm:grid-cols-4 gap-2"
            role="tablist"
            aria-label="Señas de la Unidad 1"
          >
            {SIGN_LIST.map((sign) => {
              const isSelected = sign.id === activeSign.id;
              return (
                <button
                  key={sign.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveSignId(sign.id)}
                  className={`flex flex-col items-center justify-center rounded-2xl border px-3 py-2.5 text-center transition-all cursor-pointer ${
                    isSelected
                      ? "border-[#E85D3F] bg-[#FFF0EC] shadow-xs"
                      : "border-[#EDE6DC] bg-[#FFFBF5] hover:border-[#D9CFC2] hover:bg-[#F5EFE6]/60"
                  }`}
                >
                  <span className="text-lg leading-none" aria-hidden="true">
                    {sign.emoji}
                  </span>
                  <span
                    className={`mt-1.5 text-xs font-bold tracking-wide ${
                      isSelected ? "text-[#E85D3F]" : "text-[#1E242B]"
                    }`}
                  >
                    {sign.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active sign contextual preview */}
        <div className="mt-4 rounded-2xl bg-[#FFFBF5] border border-[#EDE6DC] p-4">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white border border-[#EDE6DC] text-xl shadow-2xs">
              <span aria-hidden="true">{activeSign.emoji}</span>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-extrabold text-[#1E242B]">
                  {activeSign.label}
                </span>
                <span className="text-xs font-medium text-[#2B8A6E] inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Video real + práctica
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#5C6672]">
                {activeSign.contextHint}
              </p>
            </div>
          </div>
        </div>

        {/* Method pills */}
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF6E4] px-3 py-1.5 text-xs font-semibold text-[#9A6408]">
            <Play className="h-3.5 w-3.5 fill-current" />
            Comprehensible Input
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0EC] px-3 py-1.5 text-xs font-semibold text-[#D14B2E]">
            <Camera className="h-3.5 w-3.5" />
            Práctica con cámara e IA
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F5F0] px-3 py-1.5 text-xs font-semibold text-[#2B8A6E]">
            <Sparkles className="h-3.5 w-3.5" />
            6 lecciones interactivas
          </span>
        </div>

        {/* Bottom quick link */}
        <div className="mt-5 pt-4 border-t border-[#EDE6DC] flex items-center justify-between gap-3">
          <span className="text-xs text-[#5C6672]">
            Gratis · Sin conocimientos previos
          </span>
          <Link
            href="/auth"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E85D3F] hover:text-[#D14B2E] transition-colors"
          >
            Probar ahora
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useState } from "react";
import { CheckCircle2, Sparkles, AlertCircle } from "lucide-react";
import { SIGNS, SignId } from "@/lib/curriculum";
import { SignVideoPlayer } from "./SignVideoPlayer";

interface MatchingChallengeProps {
  videoOrder: SignId[];
  conceptOrder: SignId[];
  onMistake: () => void;
  onComplete: () => void;
}

export function MatchingChallenge({
  videoOrder,
  conceptOrder,
  onMistake,
  onComplete,
}: MatchingChallengeProps) {
  const [selectedVideo, setSelectedVideo] = useState<SignId | null>(null);
  const [selectedConcept, setSelectedConcept] = useState<SignId | null>(null);
  const [matchedIds, setMatchedIds] = useState<SignId[]>([]);
  const [mismatchMessage, setMismatchMessage] = useState<string | null>(null);

  const tryMatch = (videoSign: SignId, conceptSign: SignId) => {
    if (videoSign === conceptSign) {
      const nextMatched = [...matchedIds, videoSign];
      setMatchedIds(nextMatched);
      setSelectedVideo(null);
      setSelectedConcept(null);
      setMismatchMessage(null);

      if (nextMatched.length === videoOrder.length) {
        onComplete();
      }
    } else {
      onMistake();
      setMismatchMessage(
        `Ese video no coincide con ${SIGNS[conceptSign].displayLabel}. Volvé a mirarlo con calma (podés usar 0.75x).`
      );
      setSelectedConcept(null);
    }
  };

  const handleSelectVideo = (signId: SignId) => {
    if (matchedIds.includes(signId)) return;
    setMismatchMessage(null);

    if (selectedConcept) {
      tryMatch(signId, selectedConcept);
    } else {
      setSelectedVideo((prev) => (prev === signId ? null : signId));
    }
  };

  const handleSelectConcept = (signId: SignId) => {
    if (matchedIds.includes(signId)) return;
    setMismatchMessage(null);

    if (selectedVideo) {
      tryMatch(selectedVideo, signId);
    } else {
      setSelectedConcept((prev) => (prev === signId ? null : signId));
    }
  };

  const allMatched = matchedIds.length === videoOrder.length;

  return (
    <div className="space-y-5">
      {/* Progress pill */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#1E242B]/8 bg-white px-4 py-2.5 text-sm">
        <span className="font-semibold text-[#5C6672]">
          {allMatched
            ? "¡Emparejaste los 4 conceptos!"
            : selectedVideo
              ? "Ahora elegí el concepto que corresponde al video seleccionado."
              : selectedConcept
                ? `Ahora tocá el video que representa "${SIGNS[selectedConcept].displayLabel}".`
                : "Seleccioná un video y luego su concepto."}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F5F0] px-3 py-1 text-xs font-bold text-[#2B8A6E]">
          <Sparkles className="h-3.5 w-3.5" />
          {matchedIds.length} / {videoOrder.length} pares
        </span>
      </div>

      {/* 4 Videos grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {videoOrder.map((signId, idx) => {
          const isMatched = matchedIds.includes(signId);
          const isSelected = selectedVideo === signId;

          return (
            <div
              key={signId}
              className={`rounded-3xl border-2 p-2 transition-all ${
                isMatched
                  ? "border-[#2B8A6E] bg-[#E8F5F0]/60"
                  : isSelected
                    ? "border-[#E85D3F] bg-[#FFF0EC]/60 shadow-md"
                    : "border-transparent bg-white/70 hover:border-[#1E242B]/15"
              }`}
            >
              <SignVideoPlayer
                signId={signId}
                compact
                showLabel={isMatched}
                badgeText={`Video ${idx + 1}`}
              />

              <button
                type="button"
                disabled={isMatched}
                onClick={() => handleSelectVideo(signId)}
                className={`mt-2 flex w-full items-center justify-center gap-2 rounded-2xl px-3 py-2 text-sm font-bold transition ${
                  isMatched
                    ? "cursor-default bg-[#2B8A6E] text-white"
                    : isSelected
                      ? "bg-[#E85D3F] text-white shadow-sm"
                      : "bg-[#F5EFE6] text-[#1E242B] hover:bg-[#FEF6E4]"
                }`}
              >
                {isMatched ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    <span>
                      {SIGNS[signId].emoji} {SIGNS[signId].label}
                    </span>
                  </>
                ) : isSelected ? (
                  <span>Video {idx + 1} seleccionado</span>
                ) : (
                  <span>Elegir Video {idx + 1}</span>
                )}
              </button>
            </div>
          );
        })}
      </div>

      {/* Inline mismatch hint */}
      {mismatchMessage && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-[#E85D3F]/30 bg-[#FFF0EC] px-4 py-3 text-sm font-medium text-[#1E242B]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E85D3F]" />
          <p>{mismatchMessage}</p>
        </div>
      )}

      {/* 4 Concept chips */}
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-[#5C6672]">
          Conceptos para emparejar
        </p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {conceptOrder.map((signId) => {
            const sign = SIGNS[signId];
            const isMatched = matchedIds.includes(signId);
            const isSelected = selectedConcept === signId;

            return (
              <button
                key={signId}
                type="button"
                disabled={isMatched}
                onClick={() => handleSelectConcept(signId)}
                className={`flex flex-col items-center justify-center gap-1.5 rounded-2xl border-2 px-3 py-3.5 text-center transition-all ${
                  isMatched
                    ? "cursor-default border-[#2B8A6E]/40 bg-[#E8F5F0] text-[#2B8A6E] opacity-80"
                    : isSelected
                      ? "border-[#E85D3F] bg-[#FFF0EC] text-[#1E242B] shadow-sm ring-2 ring-[#E85D3F]/20"
                      : "border-[#1E242B]/10 bg-white text-[#1E242B] hover:-translate-y-0.5 hover:border-[#E85D3F]/50 hover:shadow-xs"
                }`}
              >
                <span className="text-2xl leading-none">{sign.emoji}</span>
                <span className="text-sm font-extrabold tracking-wide">
                  {sign.label}
                </span>
                {isMatched && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2B8A6E]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Listo
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

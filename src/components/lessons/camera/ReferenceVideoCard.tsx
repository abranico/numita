"use client";

import React, { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Gauge, Sparkles, VideoOff } from "lucide-react";
import { SIGNS, getSignVideoUrl, type SignId } from "@/lib/curriculum";
import { SIGN_POSTURE_TIPS } from "@/lib/lsa-recognizer";

interface ReferenceVideoCardProps {
  signId: SignId;
  stepLabel: string;
  sequenceSteps?: Array<{
    signId: SignId;
    done: boolean;
    active: boolean;
  }>;
}

export function ReferenceVideoCard({
  signId,
  stepLabel,
  sequenceSteps,
}: ReferenceVideoCardProps) {
  const sign = SIGNS[signId];
  const videoUrl = getSignVideoUrl(signId);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [videoError, setVideoError] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isSlowMo, setIsSlowMo] = useState(false);

  // Reset state whenever the target sign changes
  useEffect(() => {
    setVideoError(false);
    setIsPlaying(true);
    setIsSlowMo(false);
  }, [signId]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || videoError) return;
    video.playbackRate = isSlowMo ? 0.55 : 1;
  }, [isSlowMo, videoError, signId]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => {});
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const handleReplay = () => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    video.play().catch(() => {});
    setIsPlaying(true);
  };

  return (
    <div className="flex flex-col gap-4 rounded-3xl border border-[#EAE0D2] bg-white p-5 shadow-sm">
      {/* Header badge & target sign */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF6E4] px-3 py-1 text-xs font-semibold text-[#B45309]">
            <Sparkles className="h-3.5 w-3.5" />
            {stepLabel}
          </span>
          <h2 className="mt-2 flex items-center gap-2 text-2xl font-extrabold tracking-tight text-[#1E242B]">
            <span aria-hidden="true">{sign.emoji}</span>
            <span>{sign.label}</span>
          </h2>
        </div>

        <span
          className="rounded-2xl px-3 py-1.5 text-xs font-bold"
          style={{
            backgroundColor: sign.bgColor,
            color: sign.color,
          }}
        >
          Referencia LSA
        </span>
      </div>

      {/* Optional sequence pills for camara-3 */}
      {sequenceSteps && sequenceSteps.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-[#FFFBF5] p-3 border border-[#F0E6D8]">
          <span className="text-xs font-semibold text-[#5C6672] mr-1">
            Secuencia:
          </span>
          {sequenceSteps.map((item, idx) => {
            const s = SIGNS[item.signId];
            return (
              <React.Fragment key={`${item.signId}-${idx}`}>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold transition-all ${
                    item.done
                      ? "bg-[#E8F5F0] text-[#2B8A6E]"
                      : item.active
                        ? "bg-[#E85D3F] text-white shadow-sm"
                        : "bg-[#F5EFE6] text-[#5C6672]"
                  }`}
                >
                  {item.done ? "✓" : s.emoji} {s.label}
                </span>
                {idx < sequenceSteps.length - 1 && (
                  <span className="text-xs text-[#9CA3AF]">→</span>
                )}
              </React.Fragment>
            );
          })}
        </div>
      )}

      {/* Video Player — portrait-friendly so vertical LSA videos are never cropped */}
      <div className="relative h-[380px] sm:h-[430px] w-full overflow-hidden rounded-2xl bg-[#181C21] flex items-center justify-center">
        {!videoError ? (
          <>
            <video
              key={videoUrl}
              ref={videoRef}
              src={videoUrl}
              autoPlay
              loop
              muted
              playsInline
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onError={() => setVideoError(true)}
              className="h-full w-full object-contain"
            />
            {/* Floating controls */}
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={togglePlay}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm transition hover:bg-black/80"
                  aria-label={isPlaying ? "Pausar video" : "Reproducir video"}
                >
                  {isPlaying ? (
                    <Pause className="h-4 w-4" />
                  ) : (
                    <Play className="h-4 w-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleReplay}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm transition hover:bg-black/80"
                  aria-label="Repetir video"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setIsSlowMo((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold backdrop-blur-sm transition ${
                  isSlowMo
                    ? "bg-[#F4A925] text-[#1E242B]"
                    : "bg-black/60 text-white hover:bg-black/80"
                }`}
              >
                <Gauge className="h-3.5 w-3.5" />
                {isSlowMo ? "0.5x lento" : "1x normal"}
              </button>
            </div>
          </>
        ) : (
          <div
            className="flex h-full w-full flex-col items-center justify-center p-6 text-center"
            style={{ backgroundColor: sign.bgColor }}
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/90 text-4xl shadow-sm">
              {sign.emoji}
            </div>
            <p className="mt-3 text-lg font-extrabold text-[#1E242B]">
              Seña: {sign.label}
            </p>
            <p className="mt-1 max-w-xs text-xs text-[#5C6672]">
              {sign.visualCue}
            </p>
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-[11px] font-medium text-[#5C6672]">
              <VideoOff className="h-3.5 w-3.5" />
              Video de referencia pendiente en Storage ({sign.fileName})
            </div>
          </div>
        )}
      </div>

      {/* Posture & Context Guidance */}
      <div className="space-y-2.5 rounded-2xl bg-[#FFFBF5] p-4 border border-[#F0E6D8]">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-[#E85D3F]">
            Guía visual de postura
          </p>
          <p className="mt-1 text-sm leading-relaxed text-[#1E242B]">
            {SIGN_POSTURE_TIPS[signId]}
          </p>
        </div>
        <div className="border-t border-[#EFE5D8] pt-2.5">
          <p className="text-xs font-semibold text-[#5C6672]">
            {sign.contextHint}
          </p>
        </div>
      </div>
    </div>
  );
}

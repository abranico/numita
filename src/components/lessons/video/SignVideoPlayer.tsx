"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Play,
  Pause,
  Gauge,
  RotateCcw,
  VideoOff,
  UploadCloud,
} from "lucide-react";
import { SIGNS, SignId, getSignVideoUrl } from "@/lib/curriculum";

interface SignVideoPlayerProps {
  signId: SignId;
  showLabel?: boolean;
  compact?: boolean;
  badgeText?: string;
  autoPlay?: boolean;
  className?: string;
}

export function SignVideoPlayer({
  signId,
  showLabel = false,
  compact = false,
  badgeText,
  autoPlay = true,
  className = "",
}: SignVideoPlayerProps) {
  const sign = SIGNS[signId];
  const videoUrl = getSignVideoUrl(signId);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [isPlaying, setIsPlaying] = useState<boolean>(autoPlay);
  const [playbackRate, setPlaybackRate] = useState<0.75 | 1>(1);
  const [hasError, setHasError] = useState<boolean>(false);
  const [retryKey, setRetryKey] = useState<number>(0);

  useEffect(() => {
    setHasError(false);
    setIsPlaying(autoPlay);
  }, [signId, autoPlay]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || hasError) return;
    el.playbackRate = playbackRate;
  }, [playbackRate, signId, hasError, retryKey]);

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().catch(() => {
        // Ignore autoplay rejection
      });
      setIsPlaying(true);
    } else {
      el.pause();
      setIsPlaying(false);
    }
  };

  const toggleSpeed = () => {
    const nextRate: 0.75 | 1 = playbackRate === 1 ? 0.75 : 1;
    setPlaybackRate(nextRate);
    if (videoRef.current) {
      videoRef.current.playbackRate = nextRate;
    }
  };

  const handleRestart = () => {
    const el = videoRef.current;
    if (!el) return;
    el.currentTime = 0;
    el.play().catch(() => {});
    setIsPlaying(true);
  };

  const handleRetryLoad = () => {
    setHasError(false);
    setRetryKey((k) => k + 1);
  };

  return (
    <div
      className={`overflow-hidden rounded-3xl border border-[#1E242B]/10 bg-white shadow-sm ${className}`}
    >
      {/* Video viewport */}
      <div
        className={`relative w-full overflow-hidden bg-[#1E242B] ${
          compact ? "aspect-[4/3]" : "aspect-video"
        }`}
      >
        {/* Top badges */}
        <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex items-center justify-between gap-2">
          {badgeText ? (
            <span className="rounded-full bg-[#1E242B]/75 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
              {badgeText}
            </span>
          ) : (
            <span />
          )}

          {playbackRate === 0.75 && !hasError && (
            <span className="rounded-full bg-[#F4A925] px-2.5 py-1 text-xs font-bold text-[#1E242B] shadow-sm">
              0.75x · Lento
            </span>
          )}
        </div>

        {!hasError ? (
          <>
            <video
              key={`${signId}-${retryKey}`}
              ref={videoRef}
              src={videoUrl}
              autoPlay={autoPlay}
              loop
              muted
              playsInline
              onClick={togglePlay}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onLoadedMetadata={() => {
                if (videoRef.current) {
                  videoRef.current.playbackRate = playbackRate;
                }
              }}
              onError={() => setHasError(true)}
              className="h-full w-full cursor-pointer object-cover"
            />

            {/* Subtle paused overlay indicator */}
            {!isPlaying && (
              <button
                type="button"
                onClick={togglePlay}
                aria-label="Reproducir video"
                className="absolute inset-0 flex items-center justify-center bg-[#1E242B]/30 transition hover:bg-[#1E242B]/40"
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/95 text-[#E85D3F] shadow-lg">
                  <Play className="ml-0.5 h-6 w-6 fill-current" />
                </span>
              </button>
            )}

            {/* Optional sign label pill on bottom-left (only on Input steps) */}
            {showLabel && (
              <div className="pointer-events-none absolute bottom-3 left-3 z-10 flex items-center gap-2 rounded-full bg-white/95 px-3.5 py-1.5 shadow-md backdrop-blur-sm">
                <span className="text-base leading-none">{sign.emoji}</span>
                <span className="text-sm font-extrabold tracking-wide text-[#1E242B]">
                  {sign.label}
                </span>
              </div>
            )}
          </>
        ) : (
          /* Graceful fallback card when video isn't uploaded to Supabase yet */
          <div
            className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#FFFBF5] via-[#FEF6E4] to-[#FFF0EC] text-center ${
              compact ? "p-3" : "p-6"
            }`}
          >
            <div
              className={`flex items-center justify-center rounded-2xl bg-white shadow-sm ring-1 ring-[#E85D3F]/15 ${
                compact ? "mb-2 h-10 w-10" : "mb-3 h-14 w-14"
              }`}
            >
              <VideoOff
                className={`text-[#E85D3F] ${compact ? "h-5 w-5" : "h-7 w-7"}`}
              />
            </div>

            {showLabel && (
              <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-extrabold text-[#1E242B] shadow-xs ring-1 ring-[#1E242B]/10">
                <span>{sign.emoji}</span>
                <span>{sign.label}</span>
              </div>
            )}

            <p
              className={`font-bold text-[#1E242B] ${
                compact ? "text-xs" : "text-sm sm:text-base"
              }`}
            >
              Video pendiente:{" "}
              <code className="rounded-md bg-white/90 px-1.5 py-0.5 font-mono text-[#E85D3F] ring-1 ring-[#E85D3F]/20">
                {sign.fileName}
              </code>
            </p>

            <p
              className={`mt-1.5 max-w-sm text-[#5C6672] ${
                compact ? "text-[11px] leading-snug" : "text-xs sm:text-sm"
              }`}
            >
              Podés subir este video desde el botón{" "}
              <span className="inline-flex items-center gap-1 font-semibold text-[#1E242B]">
                <UploadCloud className="inline h-3.5 w-3.5 text-[#E85D3F]" />
                Videos LSA
              </span>{" "}
              en el mapa de la unidad.
            </p>

            {!compact && (
              <button
                type="button"
                onClick={handleRetryLoad}
                className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1E242B] shadow-xs ring-1 ring-[#1E242B]/10 transition hover:bg-[#F5EFE6]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reintentar carga
              </button>
            )}
          </div>
        )}
      </div>

      {/* Controls bar */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 border-t border-[#1E242B]/5 bg-[#FFFBF5] ${
          compact ? "px-2.5 py-2" : "px-4 py-2.5"
        }`}
      >
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={togglePlay}
            disabled={hasError}
            className={`inline-flex items-center gap-1.5 rounded-full font-semibold transition disabled:cursor-not-allowed disabled:opacity-45 ${
              compact ? "px-2.5 py-1 text-xs" : "px-3.5 py-1.5 text-xs sm:text-sm"
            } ${
              isPlaying
                ? "bg-[#1E242B] text-white hover:bg-[#1E242B]/90"
                : "bg-[#E85D3F] text-white hover:bg-[#D14B2E]"
            }`}
          >
            {isPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5" />
                <span>Pausar</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Reproducir</span>
              </>
            )}
          </button>

          {!compact && (
            <button
              type="button"
              onClick={handleRestart}
              disabled={hasError}
              aria-label="Reiniciar video"
              title="Ver desde el principio"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#1E242B]/10 bg-white text-[#5C6672] transition hover:bg-[#F5EFE6] hover:text-[#1E242B] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={toggleSpeed}
          disabled={hasError}
          className={`inline-flex items-center gap-1.5 rounded-full border font-semibold transition disabled:cursor-not-allowed disabled:opacity-45 ${
            compact ? "px-2.5 py-1 text-xs" : "px-3 py-1.5 text-xs sm:text-sm"
          } ${
            playbackRate === 0.75
              ? "border-[#F4A925] bg-[#FEF6E4] text-[#1E242B]"
              : "border-[#1E242B]/12 bg-white text-[#1E242B] hover:bg-[#F5EFE6]"
          }`}
        >
          <Gauge className="h-3.5 w-3.5 text-[#E85D3F]" />
          <span>{playbackRate === 0.75 ? "0.75x" : "1x"}</span>
        </button>
      </div>
    </div>
  );
}

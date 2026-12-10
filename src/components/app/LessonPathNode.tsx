"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Camera,
  Check,
  Clock,
  Lock,
  Play,
  Sparkles,
  Star,
  Zap,
} from "lucide-react";
import { SIGNS, type LessonNode } from "@/lib/curriculum";
import type { LessonNodeStatus } from "@/lib/progress";

interface LessonPathNodeProps {
  lesson: LessonNode;
  status: LessonNodeStatus;
  isPrimaryNext: boolean;
  offsetClass: string;
}

export function LessonPathNode({
  lesson,
  status,
  isPrimaryNext,
  offsetClass,
}: LessonPathNodeProps) {
  const isVideo = lesson.type === "video";
  const isCompleted = status === "completed";
  const isAvailable = status === "available";
  const isLocked = status === "locked";

  const nodeCircle = (
    <div className="relative flex flex-col items-center shrink-0">
      {/* Floating Duolingo-style "EMPEZAR" tag for the primary active lesson */}
      {isPrimaryNext && isAvailable && (
        <div className="mb-2 animate-bounce">
          <span className="relative inline-flex items-center gap-1 rounded-xl bg-white border-2 border-[#E85D3F] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#E85D3F] shadow-sm">
            Empezar
            <span
              className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 h-2.5 w-2.5 rotate-45 bg-white border-r-2 border-b-2 border-[#E85D3F]"
              aria-hidden="true"
            />
          </span>
        </div>
      )}

      <div className="relative flex items-center justify-center">
        {/* Pulsing halo on available node */}
        {isAvailable && (
          <span
            className="absolute -inset-2 rounded-full bg-[#E85D3F]/20 animate-ping"
            style={{ animationDuration: "2.4s" }}
            aria-hidden="true"
          />
        )}
        {isAvailable && (
          <span
            className="absolute -inset-1.5 rounded-full border-2 border-[#E85D3F]/35"
            aria-hidden="true"
          />
        )}

        {/* Tactile 3D node circle */}
        <div
          className={`relative flex h-20 w-20 items-center justify-center rounded-full border-b-[6px] transition-all duration-150 ${
            isCompleted
              ? "bg-[#2B8A6E] border-[#1F6A54] text-white shadow-md group-hover:brightness-105 group-active:translate-y-1 group-active:border-b-2"
              : isAvailable
              ? "bg-[#E85D3F] border-[#C24327] text-white shadow-lg group-hover:brightness-105 group-active:translate-y-1 group-active:border-b-2"
              : "bg-[#E5E7EB] border-[#CBD5E1] text-[#9CA3AF]"
          }`}
        >
          {isCompleted ? (
            <Check className="h-9 w-9 stroke-[3]" />
          ) : isLocked ? (
            <Lock className="h-7 w-7" />
          ) : isVideo ? (
            <Play className="h-8 w-8 fill-white ml-0.5" />
          ) : (
            <Camera className="h-8 w-8" />
          )}

          {/* Small corner badge */}
          {isCompleted && (
            <span className="absolute -top-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-[#F4A925] border-2 border-[#FFFBF5] text-white shadow-xs">
              <Star className="h-3.5 w-3.5 fill-white" />
            </span>
          )}
          {isAvailable && !isVideo && (
            <span className="absolute -top-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-[#F4A925] border-2 border-[#FFFBF5] text-white shadow-xs">
              <Sparkles className="h-3.5 w-3.5" />
            </span>
          )}
        </div>
      </div>
    </div>
  );

  const infoCard = (
    <div
      className={`flex-1 min-w-0 max-w-sm rounded-2xl border p-4 transition-all ${
        isCompleted
          ? "bg-white border-[#2B8A6E]/30 shadow-xs group-hover:border-[#2B8A6E]/60 group-hover:shadow-md"
          : isAvailable
          ? "bg-white border-[#E85D3F]/35 shadow-sm group-hover:border-[#E85D3F] group-hover:shadow-md"
          : "bg-[#F9FAFB] border-[#E5E7EB] opacity-80"
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-1">
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide ${
            isLocked
              ? "bg-[#E5E7EB] text-[#6B7280]"
              : isVideo
              ? "bg-[#FFF0EC] text-[#E85D3F]"
              : "bg-[#E8F5F0] text-[#2B8A6E]"
          }`}
        >
          {isVideo ? (
            <>
              <Play className="h-2.5 w-2.5 fill-current" />
              Video · Paso {lesson.order}
            </>
          ) : (
            <>
              <Camera className="h-2.5 w-2.5" />
              Cámara IA · Paso {lesson.order}
            </>
          )}
        </span>

        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#5C6672]">
          <Zap
            className={`h-3 w-3 ${
              isLocked ? "text-[#9CA3AF]" : "text-[#F4A925] fill-[#F4A925]"
            }`}
          />
          +{lesson.xpReward} XP
        </span>
      </div>

      <h3
        className={`text-base font-extrabold leading-snug ${
          isLocked ? "text-[#6B7280]" : "text-[#1E242B]"
        }`}
      >
        {lesson.title}
      </h3>
      <p
        className={`text-xs mt-0.5 ${
          isLocked ? "text-[#9CA3AF]" : "text-[#5C6672]"
        }`}
      >
        {lesson.subtitle}
      </p>

      {/* Sign chips + duration + CTA */}
      <div className="mt-3 flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5 flex-wrap">
          {lesson.signs.map((signId) => {
            const sign = SIGNS[signId];
            return (
              <span
                key={signId}
                className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-semibold ${
                  isLocked
                    ? "bg-[#F3F4F6] text-[#9CA3AF]"
                    : "bg-[#F5EFE6] text-[#1E242B]"
                }`}
              >
                <span>{sign.emoji}</span>
                <span>{sign.displayLabel}</span>
              </span>
            );
          })}
          <span className="inline-flex items-center gap-1 text-[11px] text-[#8A94A0] ml-0.5">
            <Clock className="h-3 w-3" />
            {lesson.estimatedMinutes} min
          </span>
        </div>

        {isAvailable && (
          <span className="inline-flex items-center gap-1 rounded-xl bg-[#E85D3F] px-3 py-1.5 text-xs font-bold text-white shadow-2xs group-hover:bg-[#D14B2E] transition-colors">
            Empezar
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        )}
        {isCompleted && (
          <span className="inline-flex items-center gap-1 rounded-xl bg-[#E8F5F0] px-2.5 py-1 text-xs font-bold text-[#2B8A6E]">
            <Check className="h-3.5 w-3.5" />
            Repasar
          </span>
        )}
        {isLocked && (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#9CA3AF]">
            <Lock className="h-3 w-3" />
            Bloqueada
          </span>
        )}
      </div>
    </div>
  );

  const innerLayout = (
    <div
      className={`flex flex-col sm:flex-row items-center gap-4 sm:gap-5 w-full max-w-xl ${offsetClass}`}
    >
      {nodeCircle}
      {infoCard}
    </div>
  );

  if (isLocked) {
    return (
      <div
        className="w-full flex justify-center cursor-not-allowed select-none"
        title="Completá la lección anterior para desbloquear esta etapa"
      >
        {innerLayout}
      </div>
    );
  }

  return (
    <Link
      href={lesson.href}
      className="group w-full flex justify-center focus:outline-none"
    >
      {innerLayout}
    </Link>
  );
}

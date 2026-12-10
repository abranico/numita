"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Map, RotateCcw, Sparkles } from "lucide-react";
import { NumitaMascot } from "@/components/NumitaMascot";
import { SIGNS, type LessonNode, type SignId } from "@/lib/curriculum";

interface LessonCompleteCardProps {
  lesson: LessonNode;
  nextLesson?: LessonNode;
  practicedSigns: SignId[];
  saving: boolean;
  savedToDb: boolean;
  onPracticeAgain: () => void;
}

export function LessonCompleteCard({
  lesson,
  nextLesson,
  practicedSigns,
  saving,
  savedToDb,
  onPracticeAgain,
}: LessonCompleteCardProps) {
  const uniqueSigns = Array.from(new Set(practicedSigns));

  return (
    <div className="mx-auto max-w-xl rounded-3xl border border-[#EAE0D2] bg-white p-8 text-center shadow-lg">
      <div className="flex justify-center">
        <NumitaMascot mood="cheering" size={124} className="animate-float" />
      </div>

      <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#E8F5F0] px-3.5 py-1 text-xs font-bold text-[#2B8A6E]">
        <CheckCircle2 className="h-4 w-4" />
        ¡Práctica con cámara completada!
      </span>

      <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#1E242B]">
        ¡Excelente trabajo!
      </h1>
      <p className="mt-2 text-sm text-[#5C6672]">
        Completaste <strong>{lesson.title}</strong> practicando con detección
        real de tus manos en cámara.
      </p>

      {/* XP & Signs summary */}
      <div className="mt-6 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-[#FEF6E4] p-4 border border-[#F8E2B8]">
          <p className="text-xs font-semibold text-[#B45309]">XP ganados</p>
          <p className="mt-1 flex items-center justify-center gap-1 text-2xl font-extrabold text-[#1E242B]">
            <Sparkles className="h-5 w-5 text-[#F4A925]" />+{lesson.xpReward} XP
          </p>
        </div>

        <div className="rounded-2xl bg-[#FFFBF5] p-4 border border-[#EFE5D8]">
          <p className="text-xs font-semibold text-[#5C6672]">
            Señas practicadas
          </p>
          <div className="mt-1.5 flex flex-wrap items-center justify-center gap-1.5">
            {uniqueSigns.map((id) => (
              <span
                key={id}
                className="rounded-full px-2.5 py-0.5 text-xs font-bold"
                style={{
                  backgroundColor: SIGNS[id].bgColor,
                  color: SIGNS[id].color,
                }}
              >
                {SIGNS[id].label}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Persistence status */}
      <p className="mt-4 text-xs text-[#5C6672]">
        {saving
          ? "Guardando tu progreso..."
          : savedToDb
            ? "Progreso guardado en tu cuenta de Numita."
            : "Progreso guardado localmente en este navegador."}
      </p>

      {/* Actions */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
        {nextLesson ? (
          <Link
            href={nextLesson.href}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#E85D3F] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#D14B2E]"
          >
            Siguiente lección
            <ArrowRight className="h-4 w-4" />
          </Link>
        ) : (
          <Link
            href="/app"
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#2B8A6E] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#227058]"
          >
            <Map className="h-4 w-4" />
            Volver al mapa
          </Link>
        )}

        {nextLesson && (
          <Link
            href="/app"
            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-[#EAE0D2] bg-[#FFFBF5] px-5 py-3.5 text-sm font-bold text-[#1E242B] transition hover:bg-[#F5EFE6]"
          >
            <Map className="h-4 w-4" />
            Volver al mapa
          </Link>
        )}

        <button
          type="button"
          onClick={onPracticeAgain}
          className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-transparent px-4 py-3 text-xs font-semibold text-[#5C6672] transition hover:bg-[#F5EFE6] hover:text-[#1E242B]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Practicar de nuevo
        </button>
      </div>
    </div>
  );
}

"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Map,
  Sparkles,
  CheckCircle2,
  Loader2,
  Award,
} from "lucide-react";
import {
  LessonNode,
  SIGNS,
  getNextLesson,
} from "@/lib/curriculum";
import { completeLessonInDb } from "@/lib/progress";
import { NumitaMascot } from "@/components/NumitaMascot";

interface LessonCompleteScreenProps {
  lesson: LessonNode;
  score: number;
}

export function LessonCompleteScreen({
  lesson,
  score,
}: LessonCompleteScreenProps) {
  const nextLesson = getNextLesson(lesson.id);
  const hasSavedRef = useRef(false);
  const [saveState, setSaveState] = useState<"saving" | "saved" | "local">(
    "saving"
  );

  useEffect(() => {
    if (hasSavedRef.current) return;
    hasSavedRef.current = true;

    let active = true;
    completeLessonInDb(lesson.id, lesson.xpReward, score)
      .then((res) => {
        if (!active) return;
        setSaveState(res.savedToDb ? "saved" : "local");
      })
      .catch(() => {
        if (!active) return;
        setSaveState("local");
      });

    return () => {
      active = false;
    };
  }, [lesson.id, lesson.xpReward, score]);

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4.5rem)] max-w-2xl flex-col items-center justify-center px-4 py-10 text-center">
      <div className="w-full rounded-[2rem] border border-[#1E242B]/8 bg-white p-6 shadow-sm sm:p-10">
        {/* Mascot */}
        <div className="mx-auto mb-4 flex justify-center">
          <NumitaMascot mood="cheering" size={128} className="animate-float" />
        </div>

        {/* Badge */}
        <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-[#E8F5F0] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#2B8A6E]">
          <Sparkles className="h-3.5 w-3.5" />
          Lección completada
        </div>

        <h1 className="text-2xl font-extrabold tracking-tight text-[#1E242B] sm:text-3xl">
          ¡Excelente trabajo!
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-[#5C6672] sm:text-base">
          Terminaste <span className="font-semibold text-[#1E242B]">{lesson.title}</span>{" "}
          y seguís entrenando tu comprensión visual de la LSA.
        </p>

        {/* Stats cards */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4">
          <div className="rounded-2xl border border-[#F4A925]/35 bg-[#FEF6E4] p-4">
            <div className="flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#B45309]">
              <Sparkles className="h-4 w-4 text-[#F4A925]" />
              XP ganados
            </div>
            <p className="mt-1 text-2xl font-extrabold text-[#1E242B] sm:text-3xl">
              +{lesson.xpReward} XP
            </p>
          </div>

          <div className="rounded-2xl border border-[#2B8A6E]/25 bg-[#E8F5F0] p-4">
            <div className="flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#2B8A6E]">
              <Award className="h-4 w-4 text-[#2B8A6E]" />
              Comprensión
            </div>
            <p className="mt-1 text-2xl font-extrabold text-[#1E242B] sm:text-3xl">
              {score}%
            </p>
          </div>
        </div>

        {/* Signs practiced */}
        <div className="mt-6 rounded-2xl bg-[#FFFBF5] p-4 ring-1 ring-[#1E242B]/6">
          <p className="text-xs font-bold uppercase tracking-wider text-[#5C6672]">
            Señas trabajadas en esta lección
          </p>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            {lesson.signs.map((signId) => {
              const sign = SIGNS[signId];
              return (
                <span
                  key={signId}
                  className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-bold text-[#1E242B]"
                  style={{ backgroundColor: sign.bgColor }}
                >
                  <span>{sign.emoji}</span>
                  <span>{sign.label}</span>
                </span>
              );
            })}
          </div>
        </div>

        {/* Save status */}
        <div className="mt-5 flex items-center justify-center gap-1.5 text-xs font-medium text-[#5C6672]">
          {saveState === "saving" ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#E85D3F]" />
              <span>Guardando tu progreso...</span>
            </>
          ) : saveState === "saved" ? (
            <>
              <CheckCircle2 className="h-3.5 w-3.5 text-[#2B8A6E]" />
              <span>Progreso guardado en tu cuenta</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="h-3.5 w-3.5 text-[#2B8A6E]" />
              <span>Progreso guardado en este dispositivo</span>
            </>
          )}
        </div>

        {/* CTA Buttons */}
        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
          {nextLesson && (
            <Link
              href={nextLesson.href}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#E85D3F] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#D14B2E] sm:text-base"
            >
              <span>Siguiente lección</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}

          <Link
            href="/app"
            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-[#1E242B]/12 bg-[#FFFBF5] px-6 py-3.5 text-sm font-bold text-[#1E242B] transition hover:bg-[#F5EFE6] sm:text-base"
          >
            <Map className="h-4 w-4 text-[#2B8A6E]" />
            <span>Volver al mapa</span>
          </Link>
        </div>

        {nextLesson && (
          <p className="mt-3 text-xs text-[#5C6672]">
            Próximo paso:{" "}
            <span className="font-semibold text-[#1E242B]">
              {nextLesson.title}
            </span>{" "}
            ({nextLesson.subtitle})
          </p>
        )}
      </div>
    </div>
  );
}

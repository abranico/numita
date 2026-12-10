"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Flame,
  Lock,
  Sparkles,
  Trophy,
  Zap,
} from "lucide-react";
import {
  CURRICULUM_UNITS,
  SIGN_LIST,
  UNIT_1_LESSONS,
  type UnitDefinition,
} from "@/lib/curriculum";
import {
  fetchUserProgress,
  getLessonStatus,
  type LessonNodeStatus,
  type UserProgressState,
} from "@/lib/progress";
import { NumitaMascot } from "@/components/NumitaMascot";
import { LessonPathNode } from "@/components/app/LessonPathNode";

const INITIAL_STATE: UserProgressState = {
  userId: null,
  displayName: "Explorador LSA",
  email: null,
  isAnonymous: true,
  totalXp: 0,
  streakDays: 1,
  completedLessonIds: [],
};

// S-curve horizontal offsets for the 6 nodes on the winding path
const WINDING_OFFSETS: string[] = [
  "sm:translate-x-0",
  "sm:translate-x-8",
  "sm:translate-x-3",
  "sm:-translate-x-6",
  "sm:-translate-x-2",
  "sm:translate-x-5",
];

function LockedUnitSection({ unit }: { unit: UnitDefinition }) {
  const dummyOffsets = ["-translate-x-6", "translate-x-6", "-translate-x-3"];

  return (
    <section
      aria-label={`${unit.title} — Próximamente`}
      className="relative rounded-3xl border border-[#E5E7EB] bg-[#F3F4F6]/85 p-6 sm:p-7 select-none"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E5E7EB] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#6B7280]">
              <Lock className="h-3 w-3" />
              Próximamente
            </span>
            <span className="text-xs font-semibold text-[#9CA3AF]">
              Unidad {unit.order} de {CURRICULUM_UNITS.length}
            </span>
          </div>

          <h2 className="text-xl font-extrabold text-[#4B5563]">
            {unit.title}
          </h2>
          <p className="text-sm font-semibold text-[#6B7280]">
            {unit.subtitle}
          </p>
          <p className="text-xs text-[#9CA3AF] max-w-xl leading-relaxed">
            {unit.description}
          </p>
        </div>

        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E5E7EB] text-[#9CA3AF]">
          <Lock className="h-5 w-5" />
        </div>
      </div>

      {/* Illustrative locked winding nodes */}
      <div className="mt-6 pt-5 border-t border-[#E5E7EB]/80 flex flex-col items-center gap-3.5">
        {dummyOffsets.map((offset, idx) => (
          <div
            key={`${unit.id}-locked-${idx}`}
            className={`flex items-center gap-3 ${offset}`}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E5E7EB] border-b-4 border-[#D1D5DB] text-[#9CA3AF]">
              <Lock className="h-4 w-4" />
            </div>
            <div className="h-3 w-28 rounded-full bg-[#E5E7EB]" />
          </div>
        ))}
      </div>
    </section>
  );
}

export default function AppMapPage() {
  const [progress, setProgress] = useState<UserProgressState>(INITIAL_STATE);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const data = await fetchUserProgress();
        if (active) setProgress(data);
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  const unit1 = CURRICULUM_UNITS[0];
  const lockedUnits = CURRICULUM_UNITS.filter((u) => !u.unlocked);

  const completedInUnit1 = UNIT_1_LESSONS.filter((l) =>
    progress.completedLessonIds.includes(l.id)
  ).length;
  const totalInUnit1 = UNIT_1_LESSONS.length;
  const progressPercent = Math.round((completedInUnit1 / totalInUnit1) * 100);

  // Determine the next natural available lesson for the "Continuar" CTA and floating "EMPEZAR" tag
  const primaryNextLesson =
    UNIT_1_LESSONS.find(
      (l) => !progress.completedLessonIds.includes(l.id)
    ) ?? UNIT_1_LESSONS[UNIT_1_LESSONS.length - 1];

  const resolveStatus = (lessonId: string): LessonNodeStatus =>
    getLessonStatus(lessonId, progress.completedLessonIds);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        {/* CENTER COLUMN: Progress summary + Winding Path */}
        <div className="xl:col-span-8 space-y-8">
          {/* Overall Unit 1 Progress Bar Card */}
          <div className="rounded-3xl border border-[#EDE4D8] bg-white p-5 sm:p-6 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#2B8A6E]">
                  Tu camino en LSA
                </p>
                <h1 className="text-xl sm:text-2xl font-extrabold text-[#1E242B] mt-0.5">
                  {completedInUnit1 === totalInUnit1
                    ? "¡Completaste la Unidad 1!"
                    : `¡Hola, ${progress.displayName}!`}
                </h1>
                <p className="text-xs sm:text-sm text-[#5C6672] mt-1">
                  {loading
                    ? "Cargando tu progreso desde Supabase..."
                    : `${completedInUnit1} / ${totalInUnit1} lecciones completadas en Unidad 1 · ${progress.totalXp} XP acumulados`}
                </p>
              </div>

              <Link
                href={primaryNextLesson.href}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#E85D3F] px-5 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-[#D14B2E] active:translate-y-0.5 transition-all shrink-0"
              >
                <span>
                  {completedInUnit1 === 0
                    ? "Empezar ahora"
                    : completedInUnit1 === totalInUnit1
                    ? "Repasar desafío"
                    : "Continuar"}
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Progress Bar */}
            <div className="mt-5">
              <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                <span className="text-[#5C6672]">
                  Progreso Unidad 1: Mi familia
                </span>
                <span className="text-[#2B8A6E]">{progressPercent}%</span>
              </div>
              <div className="h-3.5 w-full overflow-hidden rounded-full bg-[#F5EFE6]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#E85D3F] to-[#2B8A6E] transition-all duration-500"
                  style={{ width: `${Math.max(progressPercent, 4)}%` }}
                />
              </div>
            </div>
          </div>

          {/* UNIT 1 HERO BANNER + WINDING PATH */}
          <section aria-label={unit1.title} className="space-y-6">
            {/* Warm Terracotta Unit Header Card */}
            <div className="relative overflow-hidden rounded-3xl bg-[#E85D3F] p-6 sm:p-7 text-white shadow-md">
              {/* Subtle warm decorative circles */}
              <div
                className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-white/10"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute -bottom-12 left-1/3 h-36 w-36 rounded-full bg-[#F4A925]/20"
                aria-hidden="true"
              />

              <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div className="space-y-2 max-w-lg">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 backdrop-blur-xs px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white">
                    <Sparkles className="h-3 w-3" />
                    Unidad 1 · Desbloqueada
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                    {unit1.title}
                  </h2>
                  <p className="text-sm font-semibold text-white/95">
                    {unit1.subtitle}
                  </p>
                  <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
                    {unit1.description}
                  </p>
                </div>

                <div className="flex items-center justify-center sm:justify-end shrink-0">
                  <div className="rounded-3xl bg-white/15 p-2.5 backdrop-blur-xs">
                    <NumitaMascot
                      mood={
                        completedInUnit1 === totalInUnit1 ? "cheering" : "happy"
                      }
                      size={88}
                      className="animate-float"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* WINDING PATH CONTAINER */}
            <div className="relative py-4">
              {/* Subtle vertical spine behind nodes */}
              <div
                className="pointer-events-none absolute top-10 bottom-10 left-1/2 -translate-x-1/2 w-1 border-l-2 border-dashed border-[#E6DACB] hidden sm:block"
                aria-hidden="true"
              />

              {/* UNIFIED INTERLEAVED PATH: Video -> Cámara -> Video -> Cámara -> Video -> Cámara */}
              <div className="relative z-10 space-y-6">
                {UNIT_1_LESSONS.map((lesson, idx) => (
                  <LessonPathNode
                    key={lesson.id}
                    lesson={lesson}
                    status={resolveStatus(lesson.id)}
                    isPrimaryNext={
                      primaryNextLesson.id === lesson.id &&
                      completedInUnit1 < totalInUnit1
                    }
                    offsetClass={WINDING_OFFSETS[idx] || ""}
                  />
                ))}
              </div>
            </div>
          </section>

          {/* UNITS 2 TO 6: Locked Roadmap */}
          <div className="pt-4 space-y-5">
            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-[#E5E7EB]" />
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#9CA3AF]">
                Próximas unidades del recorrido
              </span>
              <div className="h-px flex-1 bg-[#E5E7EB]" />
            </div>

            {lockedUnits.map((unit) => (
              <LockedUnitSection key={unit.id} unit={unit} />
            ))}
          </div>
        </div>

        {/* RIGHT SIDEBAR COLUMN: Stats, Vocabulary, Video Manager & Demo Toggle */}
        <aside className="xl:col-span-4 space-y-5 xl:sticky xl:top-8">
          {/* Quick Stats & Unit Vocabulary */}
          <div className="rounded-3xl border border-[#EDE4D8] bg-white p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-[#1E242B]">
                Resumen de Unidad 1
              </h2>
              <Trophy className="h-4 w-4 text-[#F4A925]" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[#FEF6E4]/80 border border-[#F4A925]/25 p-3">
                <div className="flex items-center gap-1.5 text-[#B45309]">
                  <Zap className="h-4 w-4 text-[#F4A925] fill-[#F4A925]" />
                  <span className="text-lg font-extrabold">
                    {progress.totalXp}
                  </span>
                </div>
                <p className="text-[11px] font-semibold text-[#8A6116] mt-0.5">
                  XP acumulados
                </p>
              </div>
              <div className="rounded-2xl bg-[#FFF0EC]/80 border border-[#E85D3F]/20 p-3">
                <div className="flex items-center gap-1.5 text-[#E85D3F]">
                  <Flame className="h-4 w-4 text-[#E85D3F] fill-[#E85D3F]" />
                  <span className="text-lg font-extrabold">
                    {progress.streakDays}
                  </span>
                </div>
                <p className="text-[11px] font-semibold text-[#A13B24] mt-0.5">
                  {progress.streakDays === 1 ? "Día de racha" : "Días de racha"}
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-[#F3ECE2]">
              <p className="text-xs font-bold text-[#5C6672] mb-2.5">
                Señas de esta unidad
              </p>
              <div className="grid grid-cols-2 gap-2">
                {SIGN_LIST.map((sign) => {
                  const practiced = UNIT_1_LESSONS.some(
                    (l) =>
                      l.signs.includes(sign.id) &&
                      progress.completedLessonIds.includes(l.id)
                  );
                  return (
                    <div
                      key={sign.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-[#EDE4D8] bg-[#FFFBF5] px-3 py-2"
                    >
                      <span className="flex items-center gap-1.5 text-xs font-bold text-[#1E242B]">
                        <span>{sign.emoji}</span>
                        <span>{sign.displayLabel}</span>
                      </span>
                      {practiced ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#2B8A6E] shrink-0" />
                      ) : (
                        <span className="h-2 w-2 rounded-full bg-[#DED3C4] shrink-0" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

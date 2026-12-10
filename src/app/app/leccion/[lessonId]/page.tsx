"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  X,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Eye,
  Sparkles,
  Plus,
  BookOpen,
  SkipForward,
} from "lucide-react";
import { LessonNode, getLessonById, getNextLesson } from "@/lib/curriculum";
import { completeLessonInDb } from "@/lib/progress";
import { NumitaMascot } from "@/components/NumitaMascot";
import { SignVideoPlayer } from "@/components/lessons/video/SignVideoPlayer";
import {
  VIDEO_LESSON_STEPS,
  VideoLessonStep,
  IllustratedChoiceOption,
  VideoChoiceOption,
} from "@/components/lessons/video/lessonData";
import { MatchingChallenge } from "@/components/lessons/video/MatchingChallenge";
import { LessonCompleteScreen } from "@/components/lessons/video/LessonCompleteScreen";

type FeedbackState =
  | { kind: "idle" }
  | { kind: "correct"; message: string }
  | { kind: "incorrect"; message: string };

export default function VideoLessonPage() {
  const params = useParams();
  const rawLessonId = params?.lessonId;
  const lessonId =
    typeof rawLessonId === "string"
      ? rawLessonId
      : Array.isArray(rawLessonId)
        ? rawLessonId[0] ?? ""
        : "";

  const lesson = getLessonById(lessonId);
  const steps = VIDEO_LESSON_STEPS[lessonId];

  if (!lesson || lesson.type !== "video" || !steps || steps.length === 0) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FFFBF5] px-4 text-center">
        <div className="max-w-md rounded-3xl border border-[#1E242B]/10 bg-white p-8 shadow-sm">
          <div className="mx-auto mb-4 flex justify-center">
            <NumitaMascot mood="thinking" size={96} />
          </div>
          <h1 className="text-xl font-extrabold text-[#1E242B]">
            No encontramos esta lección
          </h1>
          <p className="mt-2 text-sm text-[#5C6672]">
            La lección solicitada no está disponible o corresponde a otro modo
            de práctica.
          </p>
          <Link
            href="/app"
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-2xl bg-[#E85D3F] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#D14B2E]"
          >
            Volver al mapa
          </Link>
        </div>
      </div>
    );
  }

  return <VideoLessonRunner key={lesson.id} lesson={lesson} steps={steps} />;
}

interface VideoLessonRunnerProps {
  lesson: LessonNode;
  steps: VideoLessonStep[];
}

function VideoLessonRunner({ lesson, steps }: VideoLessonRunnerProps) {
  const router = useRouter();
  const nextLesson = getNextLesson(lesson.id);
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [stepSolved, setStepSolved] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<FeedbackState>({ kind: "idle" });
  const [mistakes, setMistakes] = useState<number>(0);
  const [skipping, setSkipping] = useState<boolean>(false);

  const handleSkipLesson = async () => {
    if (skipping) return;
    setSkipping(true);
    try {
      await completeLessonInDb(lesson.id, lesson.xpReward, 100);
    } catch {
      // Ignore error and continue
    }
    router.push(nextLesson ? nextLesson.href : "/app");
  };

  const currentStep = steps[stepIndex];
  const totalSteps = steps.length;
  const isLastStep = stepIndex === totalSteps - 1;

  const progressPercent = isCompleted
    ? 100
    : Math.round(((stepIndex + (stepSolved || currentStep.kind === "input" ? 1 : 0.35)) / totalSteps) * 100);

  const computedScore = Math.max(70, 100 - mistakes * 10);

  const handleSelectIllustratedOption = (
    option: IllustratedChoiceOption,
    correctFeedback: string,
    incorrectFeedback: string
  ) => {
    if (stepSolved) return;
    setSelectedOptionId(option.id);

    if (option.isCorrect) {
      setStepSolved(true);
      setFeedback({ kind: "correct", message: correctFeedback });
    } else {
      setMistakes((m) => m + 1);
      setFeedback({ kind: "incorrect", message: incorrectFeedback });
    }
  };

  const handleSelectVideoOption = (
    option: VideoChoiceOption,
    correctFeedback: string,
    incorrectFeedback: string
  ) => {
    if (stepSolved) return;
    setSelectedOptionId(option.id);

    if (option.isCorrect) {
      setStepSolved(true);
      setFeedback({ kind: "correct", message: correctFeedback });
    } else {
      setMistakes((m) => m + 1);
      setFeedback({ kind: "incorrect", message: incorrectFeedback });
    }
  };

  const handleNext = () => {
    if (isLastStep) {
      setIsCompleted(true);
      return;
    }
    setStepIndex((idx) => idx + 1);
    setSelectedOptionId(null);
    setStepSolved(false);
    setFeedback({ kind: "idle" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const canContinue = currentStep.kind === "input" || stepSolved;

  return (
    <div className="min-h-screen bg-[#FFFBF5] text-[#1E242B]">
      {/* Minimalist sticky header */}
      <header className="sticky top-0 z-30 border-b border-[#1E242B]/8 bg-[#FFFBF5]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center gap-3 px-4 sm:gap-4">
          <Link
            href="/app"
            aria-label="Cerrar lección y volver al mapa"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#1E242B]/10 bg-white text-[#5C6672] transition hover:bg-[#F5EFE6] hover:text-[#1E242B]"
          >
            <X className="h-5 w-5" />
          </Link>

          {/* Animated progress bar */}
          <div className="flex-1">
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="truncate font-bold text-[#1E242B]">
                {lesson.title}
              </span>
              <span className="shrink-0 font-semibold text-[#5C6672]">
                {isCompleted
                  ? "¡Completada!"
                  : `Paso ${stepIndex + 1} de ${totalSteps}`}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F5EFE6]">
              <div
                className={`h-full rounded-full transition-all duration-500 ease-out ${
                  isCompleted ? "bg-[#2B8A6E]" : "bg-[#E85D3F]"
                }`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          <span className="hidden shrink-0 items-center gap-1 rounded-full bg-[#FEF6E4] px-3 py-1 text-xs font-bold text-[#B45309] sm:inline-flex">
            <Sparkles className="h-3.5 w-3.5 text-[#F4A925]" />
            +{lesson.xpReward} XP
          </span>

          {!isCompleted && (
            <button
              type="button"
              onClick={() => void handleSkipLesson()}
              disabled={skipping}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#1E242B]/12 bg-white px-3 py-1.5 text-xs font-bold text-[#5C6672] transition hover:border-[#E85D3F] hover:text-[#E85D3F] disabled:opacity-50 cursor-pointer"
            >
              <span>{skipping ? "Saltando..." : "Saltar lección"}</span>
              <SkipForward className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </header>

      {/* Main content */}
      {isCompleted ? (
        <LessonCompleteScreen lesson={lesson} score={computedScore} />
      ) : (
        <main className="mx-auto max-w-5xl px-4 pb-36 pt-6 sm:pt-8">
          {/* Step Kicker */}
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-[#FFF0EC] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#E85D3F]">
            <BookOpen className="h-3.5 w-3.5" />
            <span>{currentStep.kicker}</span>
          </div>

          {/* STEP KIND: INPUT (Observation) — Side-by-side layout for vertical video */}
          {currentStep.kind === "input" && (
            <section className="space-y-5">
              <h1 className="text-2xl font-extrabold tracking-tight text-[#1E242B] sm:text-3xl">
                {currentStep.title}
              </h1>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-[320px_1fr] items-start">
                <SignVideoPlayer
                  signId={currentStep.signId}
                  showLabel
                  badgeText="Observación · LSA"
                />

                <div className="space-y-4">
                  {/* Warm visual context scene */}
                  <div className="rounded-3xl border border-[#1E242B]/8 bg-white p-5 shadow-xs">
                    <div className="flex items-start gap-3.5">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FEF6E4] text-xl">
                        {currentStep.sceneEmoji}
                      </div>
                      <div>
                        <h2 className="text-base font-extrabold text-[#1E242B]">
                          {currentStep.sceneTitle}
                        </h2>
                        <p className="mt-1 text-sm leading-relaxed text-[#5C6672]">
                          {currentStep.sceneCaption}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Observation tip */}
                  <div className="flex items-start gap-3 rounded-2xl border border-[#F4A925]/35 bg-[#FEF6E4]/80 px-4 py-3.5">
                    <Eye className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]" />
                    <p className="text-sm font-medium text-[#1E242B]">
                      <span className="font-bold">Pista de observación: </span>
                      {currentStep.observationTip}
                    </p>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* STEP KIND: CHOICE (Video on left -> Illustrated Cards on right) */}
          {currentStep.kind === "choice" && (
            <section className="space-y-5">
              <h1 className="text-2xl font-extrabold tracking-tight text-[#1E242B] sm:text-3xl">
                {currentStep.prompt}
              </h1>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-[320px_1fr] items-start">
                <SignVideoPlayer
                  signId={currentStep.signId}
                  showLabel={stepSolved}
                  badgeText="Comprensión visual"
                />

                <div className="grid grid-cols-1 gap-3">
                {currentStep.options.map((opt) => {
                  const isSelected = selectedOptionId === opt.id;
                  const showCorrect = stepSolved && opt.isCorrect;
                  const showWrong =
                    !stepSolved &&
                    isSelected &&
                    feedback.kind === "incorrect";

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={stepSolved}
                      onClick={() =>
                        handleSelectIllustratedOption(
                          opt,
                          currentStep.correctFeedback,
                          currentStep.incorrectFeedback
                        )
                      }
                      className={`group flex items-center gap-4 rounded-3xl border-2 p-4 text-left transition-all ${
                        showCorrect
                          ? "border-[#2B8A6E] bg-[#E8F5F0] shadow-sm"
                          : showWrong
                            ? "border-[#E85D3F] bg-[#FFF0EC]"
                            : "border-[#1E242B]/10 bg-white hover:-translate-y-0.5 hover:border-[#E85D3F]/60 hover:shadow-sm"
                      } disabled:cursor-default`}
                    >
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FFFBF5] text-2xl ring-1 ring-[#1E242B]/8">
                        {opt.emoji}
                      </span>
                      <div className="flex-1 min-w-0">
                        <span className="block text-base font-extrabold text-[#1E242B]">
                          {opt.label}
                        </span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-[#5C6672]">
                          {opt.description}
                        </span>
                      </div>
                      {showCorrect && (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-[#2B8A6E]" />
                      )}
                      {showWrong && (
                        <AlertCircle className="h-5 w-5 shrink-0 text-[#E85D3F]" />
                      )}
                    </button>
                  );
                })}
                </div>
              </div>
            </section>
          )}

          {/* STEP KIND: VIDEO-CHOICE (Scene -> Pick the matching video) */}
          {currentStep.kind === "video-choice" && (
            <section className="space-y-5">
              <h1 className="text-2xl font-extrabold tracking-tight text-[#1E242B] sm:text-3xl">
                {currentStep.prompt}
              </h1>

              {/* Visual scene prompt */}
              <div className="rounded-3xl border border-[#F4A925]/35 bg-gradient-to-br from-[#FEF6E4] to-[#FFFBF5] p-5">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white text-2xl shadow-xs ring-1 ring-[#1E242B]/6">
                    {currentStep.sceneEmoji}
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#B45309]">
                      {currentStep.sceneTitle}
                    </p>
                    <p className="mt-0.5 text-base font-extrabold text-[#1E242B] sm:text-lg">
                      “{currentStep.sceneText}”
                    </p>
                  </div>
                </div>
              </div>

              {/* Two videos side by side */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {currentStep.options.map((opt) => {
                  const isSelected = selectedOptionId === opt.id;
                  const showCorrect = stepSolved && opt.isCorrect;
                  const showWrong =
                    !stepSolved &&
                    isSelected &&
                    feedback.kind === "incorrect";

                  return (
                    <div
                      key={opt.id}
                      className={`rounded-3xl border-2 p-2.5 transition-all ${
                        showCorrect
                          ? "border-[#2B8A6E] bg-[#E8F5F0]/70"
                          : showWrong
                            ? "border-[#E85D3F] bg-[#FFF0EC]/70"
                            : "border-[#1E242B]/8 bg-white"
                      }`}
                    >
                      <SignVideoPlayer
                        signId={opt.signId}
                        compact
                        showLabel={showCorrect}
                        badgeText={opt.badge}
                      />
                      <button
                        type="button"
                        disabled={stepSolved}
                        onClick={() =>
                          handleSelectVideoOption(
                            opt,
                            currentStep.correctFeedback,
                            currentStep.incorrectFeedback
                          )
                        }
                        className={`mt-2.5 flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-bold transition ${
                          showCorrect
                            ? "bg-[#2B8A6E] text-white"
                            : showWrong
                              ? "bg-[#E85D3F] text-white"
                              : "bg-[#1E242B] text-white hover:bg-[#E85D3F]"
                        } disabled:cursor-default`}
                      >
                        {showCorrect ? (
                          <>
                            <CheckCircle2 className="h-4 w-4" />
                            <span>¡Correcto! ({opt.badge})</span>
                          </>
                        ) : showWrong ? (
                          <>
                            <AlertCircle className="h-4 w-4" />
                            <span>Probá el otro video</span>
                          </>
                        ) : (
                          <span>Elegir {opt.badge}</span>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* STEP KIND: SEQUENCE (Two sequential videos -> Interpret idea) */}
          {currentStep.kind === "sequence" && (
            <section className="space-y-5">
              <h1 className="text-2xl font-extrabold tracking-tight text-[#1E242B] sm:text-3xl">
                {currentStep.prompt}
              </h1>

              {/* Two videos connected as a sequence */}
              <div className="relative grid grid-cols-1 items-center gap-4 sm:grid-cols-[1fr_auto_1fr]">
                <SignVideoPlayer
                  signId={currentStep.sequenceSigns[0]}
                  compact
                  showLabel={stepSolved}
                  badgeText="1° · Primera seña"
                />

                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[#FEF6E4] text-[#E85D3F] ring-2 ring-[#F4A925]/40">
                  <Plus className="h-5 w-5" />
                </div>

                <SignVideoPlayer
                  signId={currentStep.sequenceSigns[1]}
                  compact
                  showLabel={stepSolved}
                  badgeText="2° · Segunda seña"
                />
              </div>

              {/* Idea options */}
              <div className="grid grid-cols-1 gap-3">
                {currentStep.options.map((opt) => {
                  const isSelected = selectedOptionId === opt.id;
                  const showCorrect = stepSolved && opt.isCorrect;
                  const showWrong =
                    !stepSolved &&
                    isSelected &&
                    feedback.kind === "incorrect";

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={stepSolved}
                      onClick={() =>
                        handleSelectIllustratedOption(
                          opt,
                          currentStep.correctFeedback,
                          currentStep.incorrectFeedback
                        )
                      }
                      className={`flex items-center gap-4 rounded-3xl border-2 p-4 text-left transition-all ${
                        showCorrect
                          ? "border-[#2B8A6E] bg-[#E8F5F0]"
                          : showWrong
                            ? "border-[#E85D3F] bg-[#FFF0EC]"
                            : "border-[#1E242B]/10 bg-white hover:border-[#E85D3F]/60 hover:shadow-xs"
                      } disabled:cursor-default`}
                    >
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FFFBF5] text-xl ring-1 ring-[#1E242B]/8">
                        {opt.emoji}
                      </span>
                      <div className="flex-1">
                        <p className="text-base font-extrabold text-[#1E242B]">
                          {opt.label}
                        </p>
                        <p className="text-xs text-[#5C6672]">
                          {opt.description}
                        </p>
                      </div>
                      {showCorrect && (
                        <CheckCircle2 className="h-6 w-6 shrink-0 text-[#2B8A6E]" />
                      )}
                      {showWrong && (
                        <AlertCircle className="h-6 w-6 shrink-0 text-[#E85D3F]" />
                      )}
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* STEP KIND: MATCH (4-sign integrative matching challenge) */}
          {currentStep.kind === "match" && (
            <section className="space-y-4">
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight text-[#1E242B] sm:text-3xl">
                  {currentStep.prompt}
                </h1>
                <p className="mt-1 text-sm text-[#5C6672]">
                  {currentStep.subtitle}
                </p>
              </div>

              <MatchingChallenge
                videoOrder={currentStep.videoOrder}
                conceptOrder={currentStep.conceptOrder}
                onMistake={() => setMistakes((m) => m + 1)}
                onComplete={() => {
                  setStepSolved(true);
                  setFeedback({
                    kind: "correct",
                    message: currentStep.correctFeedback,
                  });
                }}
              />
            </section>
          )}
        </main>
      )}

      {/* Sticky Bottom Feedback & Action Bar */}
      {!isCompleted && (
        <div
          className={`fixed inset-x-0 bottom-0 z-30 border-t transition-colors ${
            feedback.kind === "correct"
              ? "border-[#2B8A6E]/25 bg-[#E8F5F0]"
              : feedback.kind === "incorrect"
                ? "border-[#E85D3F]/25 bg-[#FFF0EC]"
                : "border-[#1E242B]/8 bg-[#FFFBF5]/95 backdrop-blur-md"
          }`}
        >
          <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            {/* Feedback message */}
            <div className="flex items-start gap-3">
              {feedback.kind === "correct" && (
                <>
                  <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#2B8A6E]" />
                  <div>
                    <p className="text-sm font-extrabold text-[#227058]">
                      ¡Excelente!
                    </p>
                    <p className="text-xs leading-relaxed text-[#1E242B]/85 sm:text-sm">
                      {feedback.message}
                    </p>
                  </div>
                </>
              )}

              {feedback.kind === "incorrect" && (
                <>
                  <AlertCircle className="mt-0.5 h-6 w-6 shrink-0 text-[#E85D3F]" />
                  <div>
                    <p className="text-sm font-extrabold text-[#D14B2E]">
                      Volvé a mirar el video
                    </p>
                    <p className="text-xs leading-relaxed text-[#1E242B]/85 sm:text-sm">
                      {feedback.message}
                    </p>
                  </div>
                </>
              )}

              {feedback.kind === "idle" && (
                <p className="text-xs font-medium text-[#5C6672] sm:text-sm">
                  {currentStep.kind === "input"
                    ? "Cuando te sientas listo, pasá al siguiente paso."
                    : "Observá el video y elegí tu respuesta."}
                </p>
              )}
            </div>

            {/* Continue / Finish button */}
            <button
              type="button"
              disabled={!canContinue}
              onClick={handleNext}
              className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl px-6 py-3 text-sm font-bold transition sm:text-base ${
                canContinue
                  ? feedback.kind === "correct"
                    ? "bg-[#2B8A6E] text-white shadow-sm hover:bg-[#227058]"
                    : "bg-[#E85D3F] text-white shadow-sm hover:bg-[#D14B2E]"
                  : "cursor-not-allowed bg-[#1E242B]/10 text-[#5C6672]"
              }`}
            >
              <span>{isLastStep ? "Finalizar lección" : "Continuar"}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

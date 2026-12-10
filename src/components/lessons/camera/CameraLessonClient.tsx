"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Camera,
  CameraOff,
  CheckCircle2,
  Hand,
  Info,
  Loader2,
  RefreshCw,
  Sliders,
  Sparkles,
} from "lucide-react";
import {
  SIGNS,
  SIGN_LIST,
  getLessonById,
  getNextLesson,
  type SignId,
} from "@/lib/curriculum";
import { completeLessonInDb } from "@/lib/progress";
import {
  HOLD_CONFIDENCE_THRESHOLD,
  HOLD_DURATION_MS,
  classifyHandLandmarks,
  drawHandLandmarks,
  getHandLandmarker,
  getSampleCounts,
  loadCalibratedSamples,
  type CalibrationStore,
  type RecognitionResult,
} from "@/lib/lsa-recognizer";
import { ReferenceVideoCard } from "@/components/lessons/camera/ReferenceVideoCard";
import { CalibrationModal } from "@/components/lessons/camera/CalibrationModal";
import { LessonCompleteCard } from "@/components/lessons/camera/LessonCompleteCard";

interface PracticeStep {
  signId: SignId;
  label: string;
  isSequence?: boolean;
}

const LESSON_STEPS: Record<string, PracticeStep[]> = {
  "camara-1": [
    {
      signId: "mama",
      label: "Paso 1 de 1 · Práctica guiada",
    },
  ],
  "camara-2": [
    {
      signId: "papa",
      label: "Paso 1 de 2 · Primera seña",
    },
    {
      signId: "casa",
      label: "Paso 2 de 2 · Segunda seña",
    },
  ],
  "camara-3": [
    {
      signId: "familia",
      label: "Paso 1 de 4 · Nueva seña",
    },
    {
      signId: "mama",
      label: "Paso 2 de 4 · Secuencia integradora (1/3)",
      isSequence: true,
    },
    {
      signId: "casa",
      label: "Paso 3 de 4 · Secuencia integradora (2/3)",
      isSequence: true,
    },
    {
      signId: "familia",
      label: "Paso 4 de 4 · Secuencia integradora (3/3)",
      isSequence: true,
    },
  ],
};

type CameraStatus =
  | "idle"
  | "loading-model"
  | "requesting-camera"
  | "active"
  | "permission-denied"
  | "no-camera"
  | "error";

const EMPTY_RECOGNITION: RecognitionResult = {
  handsDetected: 0,
  predictedSign: null,
  confidence: 0,
  scores: { mama: 0, papa: 0, casa: 0, familia: 0 },
  mode: "base-prototype",
  featureVector: null,
  liveHint: "Colocá tus manos frente a la cámara para comenzar.",
};

interface CameraLessonClientProps {
  lessonId: string;
}

export function CameraLessonClient({ lessonId }: CameraLessonClientProps) {
  const lesson = getLessonById(lessonId);
  const nextLesson = getNextLesson(lessonId);
  const steps = useMemo(() => LESSON_STEPS[lessonId] ?? [], [lessonId]);

  const [stepIndex, setStepIndex] = useState(0);
  const [stepValidated, setStepValidated] = useState(false);
  const [lessonCompleted, setLessonCompleted] = useState(false);
  const [savingCompletion, setSavingCompletion] = useState(false);
  const [savedToDb, setSavedToDb] = useState(false);

  const [cameraStatus, setCameraStatus] = useState<CameraStatus>("idle");
  const [cameraErrorMsg, setCameraErrorMsg] = useState<string | null>(null);
  const [recognition, setRecognition] =
    useState<RecognitionResult>(EMPTY_RECOGNITION);
  const [holdProgress, setHoldProgress] = useState(0);

  const [calibrationOpen, setCalibrationOpen] = useState(false);
  const [calibrationStore, setCalibrationStore] = useState<CalibrationStore>(
    () => loadCalibratedSamples()
  );

  // Refs for real-time MediaPipe loop (avoids stale closures & excessive re-renders)
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const lastVideoTimeRef = useRef<number>(-1);
  const lastTimestampRef = useRef<number>(0);
  const lastFramePerfRef = useRef<number>(0);
  const lastUiSyncRef = useRef<number>(0);

  const holdMsRef = useRef<number>(0);
  const missGraceMsRef = useRef<number>(0);
  const latestFeatureRef = useRef<{ vector: number[] | null; hands: number }>({
    vector: null,
    hands: 0,
  });

  const calibrationStoreRef = useRef(calibrationStore);
  calibrationStoreRef.current = calibrationStore;

  const calibrationOpenRef = useRef(calibrationOpen);
  calibrationOpenRef.current = calibrationOpen;

  const stepIndexRef = useRef(stepIndex);
  stepIndexRef.current = stepIndex;

  const stepValidatedRef = useRef(stepValidated);
  stepValidatedRef.current = stepValidated;

  const lessonCompletedRef = useRef(lessonCompleted);
  lessonCompletedRef.current = lessonCompleted;

  const stopCameraResources = useCallback(() => {
    if (rafIdRef.current !== null) {
      window.cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const handleLessonFinish = useCallback(async () => {
    stopCameraResources();
    setLessonCompleted(true);
    if (!lesson) return;
    setSavingCompletion(true);
    try {
      const res = await completeLessonInDb(lesson.id, lesson.xpReward, 100);
      setSavedToDb(res.savedToDb);
    } catch {
      setSavedToDb(false);
    } finally {
      setSavingCompletion(false);
    }
  }, [lesson, stopCameraResources]);

  const handleStepValidated = useCallback(() => {
    if (stepValidatedRef.current) return;
    stepValidatedRef.current = true;
    setStepValidated(true);
    setHoldProgress(100);

    window.setTimeout(() => {
      const nextIdx = stepIndexRef.current + 1;
      holdMsRef.current = 0;
      missGraceMsRef.current = 0;
      setHoldProgress(0);
      setStepValidated(false);
      stepValidatedRef.current = false;

      if (nextIdx >= steps.length) {
        void handleLessonFinish();
      } else {
        setStepIndex(nextIdx);
      }
    }, 1150);
  }, [steps.length, handleLessonFinish]);

  const startCameraAndDetector = useCallback(async () => {
    stopCameraResources();
    setCameraErrorMsg(null);

    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setCameraStatus("no-camera");
      setCameraErrorMsg(
        "Tu navegador no soporta acceso a cámara (getUserMedia)."
      );
      return;
    }

    try {
      setCameraStatus("loading-model");
      const landmarker = await getHandLandmarker();

      setCameraStatus("requesting-camera");
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
        audio: false,
      });

      // Guard if component unmounted or lesson finished while awaiting permission
      if (lessonCompletedRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }

      streamRef.current = stream;
      const video = videoRef.current;
      if (!video) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }

      video.srcObject = stream;
      await video.play();

      setCameraStatus("active");
      lastVideoTimeRef.current = -1;
      lastFramePerfRef.current = performance.now();

      const processFrame = () => {
        if (!streamRef.current || lessonCompletedRef.current) {
          return;
        }

        const vid = videoRef.current;
        const canvas = canvasRef.current;

        if (
          vid &&
          canvas &&
          vid.readyState >= 2 &&
          vid.videoWidth > 0 &&
          vid.videoHeight > 0
        ) {
          if (
            canvas.width !== vid.videoWidth ||
            canvas.height !== vid.videoHeight
          ) {
            canvas.width = vid.videoWidth;
            canvas.height = vid.videoHeight;
          }

          if (vid.currentTime !== lastVideoTimeRef.current) {
            lastVideoTimeRef.current = vid.currentTime;
            const nowPerf = performance.now();
            const dt = Math.min(100, Math.max(0, nowPerf - lastFramePerfRef.current));
            lastFramePerfRef.current = nowPerf;

            // Strictly monotonically increasing timestamp required by MediaPipe VIDEO mode
            const ts = Math.max(Math.round(nowPerf), lastTimestampRef.current + 1);
            lastTimestampRef.current = ts;

            const result = landmarker.detectForVideo(vid, ts);
            const classified = classifyHandLandmarks(
              result,
              calibrationStoreRef.current
            );

            latestFeatureRef.current = {
              vector: classified.featureVector,
              hands: classified.handsDetected,
            };

            const currentTarget = steps[stepIndexRef.current]?.signId;
            const targetScore = currentTarget
              ? classified.scores[currentTarget] ?? 0
              : 0;
            const isMatchingTarget =
              Boolean(currentTarget) &&
              classified.handsDetected > 0 &&
              (targetScore >= HOLD_CONFIDENCE_THRESHOLD ||
                (classified.predictedSign === currentTarget &&
                  classified.confidence >= HOLD_CONFIDENCE_THRESHOLD));

            const ctx = canvas.getContext("2d");
            if (ctx) {
              drawHandLandmarks(
                ctx,
                result.landmarks ?? [],
                canvas.width,
                canvas.height,
                isMatchingTarget
              );
            }

            // Temporal stability meter (disabled while calibration modal is open or between steps)
            if (!calibrationOpenRef.current && !stepValidatedRef.current && currentTarget) {
              if (isMatchingTarget) {
                missGraceMsRef.current = 0;
                holdMsRef.current = Math.min(
                  HOLD_DURATION_MS,
                  holdMsRef.current + dt
                );
                if (holdMsRef.current >= HOLD_DURATION_MS) {
                  handleStepValidated();
                }
              } else {
                missGraceMsRef.current += dt;
                if (missGraceMsRef.current > 450) {
                  holdMsRef.current = Math.max(0, holdMsRef.current - dt * 0.6);
                }
              }
            }

            // Throttle React UI state updates to ~15 fps for smooth, low-overhead rendering
            if (nowPerf - lastUiSyncRef.current >= 65) {
              lastUiSyncRef.current = nowPerf;
              setRecognition(classified);
              if (!stepValidatedRef.current) {
                setHoldProgress(
                  Math.min(
                    100,
                    Math.round((holdMsRef.current / HOLD_DURATION_MS) * 100)
                  )
                );
              }
            }
          }
        }

        rafIdRef.current = window.requestAnimationFrame(processFrame);
      };

      rafIdRef.current = window.requestAnimationFrame(processFrame);
    } catch (err) {
      const domErr = err as { name?: string; message?: string };
      if (
        domErr?.name === "NotAllowedError" ||
        domErr?.name === "PermissionDeniedError"
      ) {
        setCameraStatus("permission-denied");
        setCameraErrorMsg(
          "Necesitamos permiso para usar tu cámara y analizar la postura de tus manos en vivo."
        );
      } else if (
        domErr?.name === "NotFoundError" ||
        domErr?.name === "DevicesNotFoundError"
      ) {
        setCameraStatus("no-camera");
        setCameraErrorMsg(
          "No encontramos una webcam conectada en este dispositivo."
        );
      } else {
        setCameraStatus("error");
        setCameraErrorMsg(
          domErr?.message ||
            "No pudimos iniciar el reconocimiento en cámara. Intentá nuevamente."
        );
      }
    }
  }, [steps, stopCameraResources, handleStepValidated]);

  // Auto-start camera when lesson loads and clean up tracks + RAF on unmount
  useEffect(() => {
    if (!lesson || steps.length === 0 || lessonCompleted) return;
    void startCameraAndDetector();
    return () => {
      stopCameraResources();
    };
  }, [lesson, steps.length, lessonCompleted, startCameraAndDetector, stopCameraResources]);

  const handlePracticeAgain = () => {
    holdMsRef.current = 0;
    missGraceMsRef.current = 0;
    setHoldProgress(0);
    setStepIndex(0);
    setStepValidated(false);
    stepValidatedRef.current = false;
    setLessonCompleted(false);
    lessonCompletedRef.current = false;
  };

  const getLatestFeatureVector = useCallback(
    () => latestFeatureRef.current,
    []
  );

  // Invalid lessonId guard
  if (!lesson || lesson.type !== "camera" || steps.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="text-2xl font-extrabold text-[#1E242B]">
          Lección de cámara no encontrada
        </h1>
        <p className="mt-2 text-sm text-[#5C6672]">
          No encontramos la práctica solicitada ({lessonId}).
        </p>
        <Link
          href="/app"
          className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-[#E85D3F] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#D14B2E]"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver al mapa de aprendizaje
        </Link>
      </div>
    );
  }

  // Completion screen
  if (lessonCompleted) {
    return (
      <main className="min-h-screen bg-[#FFFBF5] px-4 py-10">
        <LessonCompleteCard
          lesson={lesson}
          nextLesson={nextLesson}
          practicedSigns={steps.map((s) => s.signId)}
          saving={savingCompletion}
          savedToDb={savedToDb}
          onPracticeAgain={handlePracticeAgain}
        />
      </main>
    );
  }

  const currentStep = steps[stepIndex];
  const targetSign = SIGNS[currentStep.signId];
  const sampleCounts = getSampleCounts(calibrationStore);
  const calibratedCount = Object.values(sampleCounts).filter((c) => c >= 3).length;

  const isTargetMatching =
    recognition.handsDetected > 0 &&
    recognition.predictedSign === currentStep.signId &&
    recognition.confidence >= HOLD_CONFIDENCE_THRESHOLD;

  const overallProgressPct = Math.round(
    ((stepIndex + (stepValidated ? 1 : 0)) / steps.length) * 100
  );

  // Build sequence status pills for camara-3 steps 1..3
  const sequenceSteps =
    lessonId === "camara-3" && currentStep.isSequence
      ? steps.slice(1).map((st, idx) => {
          const globalIdx = idx + 1;
          return {
            signId: st.signId,
            done: globalIdx < stepIndex || (globalIdx === stepIndex && stepValidated),
            active: globalIdx === stepIndex && !stepValidated,
          };
        })
      : undefined;

  return (
    <main className="min-h-screen bg-[#FFFBF5] pb-12">
      {/* Top Navigation & Progress Bar */}
      <header className="sticky top-0 z-30 border-b border-[#EFE5D8] bg-[#FFFBF5]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/app"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#EAE0D2] bg-white text-[#1E242B] transition hover:bg-[#F5EFE6]"
              aria-label="Volver al mapa"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[#5C6672]">
                {lesson.subtitle}
              </p>
              <h1 className="truncate text-base font-extrabold text-[#1E242B] sm:text-lg">
                {lesson.title}
              </h1>
            </div>
          </div>

          {/* Step progress bar (desktop) */}
          <div className="hidden flex-1 max-w-xs items-center gap-3 md:flex">
            <div className="h-3 flex-1 overflow-hidden rounded-full bg-[#EFE5D8]">
              <div
                className="h-full rounded-full bg-[#2B8A6E] transition-all duration-500"
                style={{ width: `${Math.max(8, overallProgressPct)}%` }}
              />
            </div>
            <span className="text-xs font-bold text-[#5C6672]">
              {stepIndex + 1}/{steps.length}
            </span>
          </div>

          {/* Calibration button */}
          <button
            type="button"
            onClick={() => setCalibrationOpen(true)}
            className="inline-flex shrink-0 items-center gap-2 rounded-2xl border border-[#EAE0D2] bg-white px-3.5 py-2 text-xs font-bold text-[#1E242B] shadow-2xs transition hover:border-[#E85D3F] hover:text-[#E85D3F]"
          >
            <Sliders className="h-4 w-4 text-[#E85D3F]" />
            <span className="hidden sm:inline">Calibrar IA</span>
            {calibratedCount > 0 && (
              <span className="rounded-full bg-[#E8F5F0] px-2 py-0.5 text-[10px] font-extrabold text-[#2B8A6E]">
                {calibratedCount}/4
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Main 2-column content */}
      <div className="mx-auto mt-6 max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Column: Reference Video + Posture Guide */}
          <div className="lg:col-span-5">
            <ReferenceVideoCard
              signId={currentStep.signId}
              stepLabel={currentStep.label}
              sequenceSteps={sequenceSteps}
            />
          </div>

          {/* Right Column: Live Camera + MediaPipe Canvas + Hold Validation */}
          <div className="lg:col-span-7">
            <div className="flex flex-col gap-4 rounded-3xl border border-[#EAE0D2] bg-white p-5 shadow-sm">
              {/* Camera Header */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#E8F5F0] text-[#2B8A6E]">
                    <Camera className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-extrabold text-[#1E242B]">
                      Tu cámara en vivo
                    </p>
                    <p className="text-xs text-[#5C6672]">
                      Hacé la seña <strong>{targetSign.label}</strong> y
                      mantenela ~1.2s
                    </p>
                  </div>
                </div>

                {/* Classifier mode pill */}
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                    recognition.mode === "calibrated-knn"
                      ? "bg-[#E8F5F0] text-[#2B8A6E]"
                      : "bg-[#FEF6E4] text-[#B45309]"
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {recognition.mode === "calibrated-knn"
                    ? "IA k-NN calibrada"
                    : recognition.mode === "hybrid"
                      ? "IA híbrida"
                      : "IA MediaPipe base"}
                </span>
              </div>

              {/* Video + Canvas Viewport */}
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#1E242B]">
                {/* Mirrored live webcam feed */}
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className={`h-full w-full scale-x-[-1] object-cover transition-opacity duration-300 ${
                    cameraStatus === "active" ? "opacity-100" : "opacity-0"
                  }`}
                />

                {/* Mirrored MediaPipe 21-point hand skeleton overlay */}
                <canvas
                  ref={canvasRef}
                  className="pointer-events-none absolute inset-0 h-full w-full scale-x-[-1] object-cover"
                />

                {/* Top live status overlays when camera is active */}
                {cameraStatus === "active" && (
                  <div className="pointer-events-none absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold backdrop-blur-md ${
                        recognition.handsDetected > 0
                          ? "bg-[#2B8A6E]/90 text-white"
                          : "bg-black/60 text-white"
                      }`}
                    >
                      <Hand className="h-3.5 w-3.5" />
                      {recognition.handsDetected === 0
                        ? "Buscando manos..."
                        : recognition.handsDetected === 1
                          ? "1 mano detectada"
                          : "2 manos detectadas"}
                    </span>

                    {recognition.predictedSign && (
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold backdrop-blur-md ${
                          isTargetMatching
                            ? "bg-[#2B8A6E] text-white"
                            : "bg-black/65 text-white"
                        }`}
                      >
                        Detectado: {SIGNS[recognition.predictedSign].label} (
                        {Math.round(recognition.confidence * 100)}%)
                      </span>
                    )}
                  </div>
                )}

                {/* Validated step celebration overlay */}
                {stepValidated && (
                  <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#2B8A6E]/85 p-6 text-center text-white backdrop-blur-xs">
                    <CheckCircle2 className="h-16 w-16 text-white drop-shadow" />
                    <p className="mt-3 text-2xl font-extrabold">
                      ¡Excelente! {targetSign.label} reconocida
                    </p>
                    <p className="mt-1 text-sm text-white/90">
                      {stepIndex + 1 < steps.length
                        ? "Pasando a la siguiente seña..."
                        : "Completando lección..."}
                    </p>
                  </div>
                )}

                {/* Loading / Permission / Error states */}
                {cameraStatus !== "active" && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-white">
                    {cameraStatus === "loading-model" ||
                    cameraStatus === "requesting-camera" ||
                    cameraStatus === "idle" ? (
                      <>
                        <Loader2 className="h-10 w-10 animate-spin text-[#F4A925]" />
                        <p className="mt-3 text-base font-bold">
                          {cameraStatus === "loading-model"
                            ? "Cargando modelo MediaPipe HandLandmarker..."
                            : "Solicitando acceso a tu cámara..."}
                        </p>
                        <p className="mt-1 max-w-sm text-xs text-white/75">
                          El procesamiento ocurre 100% en tu navegador. Ningún
                          video se envía a servidores externos.
                        </p>
                      </>
                    ) : (
                      <>
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-[#F4A925]">
                          <CameraOff className="h-7 w-7" />
                        </div>
                        <p className="mt-3 text-base font-bold">
                          {cameraStatus === "permission-denied"
                            ? "Permiso de cámara denegado"
                            : cameraStatus === "no-camera"
                              ? "No se detectó cámara"
                              : "Error al iniciar la cámara"}
                        </p>
                        <p className="mt-1.5 max-w-sm text-xs text-white/80">
                          {cameraErrorMsg}
                        </p>
                        <button
                          type="button"
                          onClick={() => void startCameraAndDetector()}
                          className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-[#E85D3F] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#D14B2E]"
                        >
                          <RefreshCw className="h-4 w-4" />
                          Reintentar cámara
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Temporal Hold Validation Bar */}
              <div className="rounded-2xl border border-[#EFE5D8] bg-[#FFFBF5] p-4">
                <div className="flex items-center justify-between gap-2 text-xs font-bold">
                  <span
                    className={
                      isTargetMatching ? "text-[#2B8A6E]" : "text-[#1E242B]"
                    }
                  >
                    {stepValidated
                      ? `¡${targetSign.label} validada!`
                      : isTargetMatching
                        ? `Manteniendo seña ${targetSign.label}...`
                        : `Objetivo: ${targetSign.label} (confianza ≥ ${Math.round(HOLD_CONFIDENCE_THRESHOLD * 100)}%)`}
                  </span>
                  <span
                    className={
                      isTargetMatching ? "text-[#2B8A6E]" : "text-[#5C6672]"
                    }
                  >
                    {holdProgress}%
                  </span>
                </div>

                <div className="mt-2 h-3.5 w-full overflow-hidden rounded-full bg-[#EAE0D2]">
                  <div
                    className={`h-full rounded-full transition-all duration-100 ${
                      isTargetMatching || stepValidated
                        ? "bg-[#2B8A6E]"
                        : "bg-[#F4A925]"
                    }`}
                    style={{ width: `${holdProgress}%` }}
                  />
                </div>

                <p className="mt-2 text-xs text-[#5C6672]">
                  {recognition.liveHint}
                </p>
              </div>

              {/* Live 4-class probability telemetry */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {SIGN_LIST.map((s) => {
                  const pct = Math.round((recognition.scores[s.id] ?? 0) * 100);
                  const isTarget = s.id === currentStep.signId;
                  return (
                    <div
                      key={s.id}
                      className={`rounded-2xl border p-2.5 transition ${
                        isTarget
                          ? "border-[#E85D3F] bg-[#FFF0EC]/60"
                          : "border-[#EFE5D8] bg-white"
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-bold text-[#1E242B]">
                        <span>
                          {s.emoji} {s.label}
                        </span>
                        <span className="tabular-nums text-[#5C6672]">
                          {pct}%
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#F5EFE6]">
                        <div
                          className="h-full rounded-full transition-all duration-150"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: isTarget ? "#2B8A6E" : s.color,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Transparent & Respectful Footer Disclaimer */}
        <footer className="mt-6 flex items-start gap-2.5 rounded-2xl border border-[#EAE0D2] bg-white/80 px-4 py-3 text-xs text-[#5C6672]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2B8A6E]" />
          <p className="leading-relaxed">
            La IA analiza la postura de tus manos como apoyo de práctica; no
            reemplaza la retroalimentación de docentes y hablantes de la
            comunidad sorda.
          </p>
        </footer>
      </div>

      {/* Few-Shot Calibration Modal */}
      <CalibrationModal
        isOpen={calibrationOpen}
        onClose={() => setCalibrationOpen(false)}
        calibrationStore={calibrationStore}
        onUpdateStore={setCalibrationStore}
        getLatestFeatureVector={getLatestFeatureVector}
        cameraActive={cameraStatus === "active"}
      />
    </main>
  );
}

"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  CircleDot,
  Sliders,
  Trash2,
  X,
  AlertCircle,
  Hand,
} from "lucide-react";
import { SIGN_LIST, type SignId } from "@/lib/curriculum";
import {
  addCalibratedSamples,
  clearCalibratedSamples,
  getSampleCounts,
  type CalibrationStore,
} from "@/lib/lsa-recognizer";

interface CalibrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  calibrationStore: CalibrationStore;
  onUpdateStore: (next: CalibrationStore) => void;
  getLatestFeatureVector: () => { vector: number[] | null; hands: number };
  cameraActive: boolean;
}

const RECORD_DURATION_MS = 2000;
const SAMPLE_INTERVAL_MS = 110;

export function CalibrationModal({
  isOpen,
  onClose,
  calibrationStore,
  onUpdateStore,
  getLatestFeatureVector,
  cameraActive,
}: CalibrationModalProps) {
  const [recordingSign, setRecordingSign] = useState<SignId | null>(null);
  const [progress, setProgress] = useState(0);
  const [capturedCount, setCapturedCount] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);

  const timerRef = useRef<number | null>(null);
  const storeRef = useRef(calibrationStore);
  storeRef.current = calibrationStore;

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
      }
    };
  }, []);

  if (!isOpen) return null;

  const counts = getSampleCounts(calibrationStore);
  const totalSamples = Object.values(counts).reduce((a, b) => a + b, 0);

  const startRecording = (signId: SignId) => {
    if (!cameraActive) {
      setFeedback("Activá primero la cámara para grabar tus señas.");
      return;
    }
    if (recordingSign) return;

    setFeedback(null);
    setRecordingSign(signId);
    setProgress(0);
    setCapturedCount(0);

    const collected: number[][] = [];
    const startedAt = performance.now();

    timerRef.current = window.setInterval(() => {
      const elapsed = performance.now() - startedAt;
      const pct = Math.min(100, Math.round((elapsed / RECORD_DURATION_MS) * 100));
      setProgress(pct);

      const { vector, hands } = getLatestFeatureVector();
      if (vector && hands > 0) {
        collected.push(vector);
        setCapturedCount(collected.length);
      }

      if (elapsed >= RECORD_DURATION_MS) {
        if (timerRef.current !== null) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        setRecordingSign(null);
        setProgress(0);

        if (collected.length >= 3) {
          const updated = addCalibratedSamples(storeRef.current, signId, collected);
          onUpdateStore(updated);
          setFeedback(
            `¡Listo! Se guardaron ${collected.length} muestras reales de landmarks.`
          );
        } else {
          setFeedback(
            "No se detectaron suficientes manos durante los 2 segundos. Mantené tu seña visible frente a la cámara e intentá de nuevo."
          );
        }
      }
    }, SAMPLE_INTERVAL_MS);
  };

  const handleClearOne = (signId: SignId) => {
    const updated = clearCalibratedSamples(calibrationStore, signId);
    onUpdateStore(updated);
    setFeedback(null);
  };

  const handleClearAll = () => {
    const updated = clearCalibratedSamples(calibrationStore);
    onUpdateStore(updated);
    setFeedback("Calibración reiniciada. Volviste al clasificador base.");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="calibration-modal-title"
    >
      <div className="w-full max-w-lg rounded-3xl border border-[#EAE0D2] bg-[#FFFBF5] p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FFF0EC] text-[#E85D3F]">
              <Sliders className="h-5 w-5" />
            </div>
            <div>
              <h3
                id="calibration-modal-title"
                className="text-lg font-extrabold text-[#1E242B]"
              >
                Calibrar IA con tus señas (Hackathon)
              </h3>
              <p className="text-xs text-[#5C6672]">
                Few-shot learning real en tu navegador con MediaPipe + k-NN
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-[#5C6672] transition hover:bg-[#F5EFE6] hover:text-[#1E242B]"
            aria-label="Cerrar calibración"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Explanation */}
        <p className="mt-3 rounded-2xl bg-white p-3 text-xs leading-relaxed text-[#5C6672] border border-[#EFE5D8]">
          Hacé la seña frente a la cámara y tocá <strong>Grabar 2s</strong>. Se
          capturan vectores 3D normalizados de tus manos y se guardan localmente
          (<code className="text-[11px]">localStorage</code>) para que el
          clasificador k-NN reconozca tu estilo con alta precisión.
        </p>

        {!cameraActive && (
          <div className="mt-3 flex items-center gap-2 rounded-2xl bg-[#FEF6E4] px-3.5 py-2.5 text-xs font-medium text-[#B45309]">
            <AlertCircle className="h-4 w-4 shrink-0" />
            Activá la cámara primero para grabar muestras reales.
          </div>
        )}

        {/* Signs list */}
        <div className="mt-4 space-y-2.5">
          {SIGN_LIST.map((sign) => {
            const count = counts[sign.id];
            const isRec = recordingSign === sign.id;

            return (
              <div
                key={sign.id}
                className={`rounded-2xl border p-3.5 transition ${
                  isRec
                    ? "border-[#E85D3F] bg-[#FFF0EC]"
                    : "border-[#EAE0D2] bg-white"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl" aria-hidden="true">
                      {sign.emoji}
                    </span>
                    <div>
                      <p className="text-sm font-extrabold text-[#1E242B]">
                        {sign.label}
                      </p>
                      <p className="flex items-center gap-1 text-xs text-[#5C6672]">
                        {count >= 3 ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#2B8A6E]" />
                            <span className="font-semibold text-[#2B8A6E]">
                              {count} muestras calibradas
                            </span>
                          </>
                        ) : (
                          <span>Sin calibrar (usa prototipo base)</span>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {count > 0 && !isRec && (
                      <button
                        type="button"
                        onClick={() => handleClearOne(sign.id)}
                        className="rounded-xl p-2 text-[#5C6672] transition hover:bg-[#F5EFE6] hover:text-[#E85D3F]"
                        title={`Borrar muestras de ${sign.label}`}
                        aria-label={`Borrar muestras de ${sign.label}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={!cameraActive || (recordingSign !== null && !isRec)}
                      onClick={() => startRecording(sign.id)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                        isRec
                          ? "bg-[#E85D3F] text-white"
                          : "bg-[#1E242B] text-white hover:bg-[#323B46] disabled:opacity-40"
                      }`}
                    >
                      <CircleDot
                        className={`h-3.5 w-3.5 ${isRec ? "animate-pulse" : ""}`}
                      />
                      {isRec ? "Grabando..." : "Grabar 2s"}
                    </button>
                  </div>
                </div>

                {isRec && (
                  <div className="mt-3 space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-[#E85D3F]">
                      <span className="inline-flex items-center gap-1">
                        <Hand className="h-3.5 w-3.5" />
                        Mantené la seña {sign.label} ({capturedCount} frames)
                      </span>
                      <span>{progress}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-white">
                      <div
                        className="h-full rounded-full bg-[#E85D3F] transition-all duration-100"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Feedback */}
        {feedback && (
          <p className="mt-3 rounded-xl bg-[#E8F5F0] px-3.5 py-2 text-xs font-semibold text-[#2B8A6E]">
            {feedback}
          </p>
        )}

        {/* Footer actions */}
        <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#EFE5D8] pt-4">
          <button
            type="button"
            disabled={totalSamples === 0 || recordingSign !== null}
            onClick={handleClearAll}
            className="text-xs font-semibold text-[#5C6672] transition hover:text-[#E85D3F] disabled:opacity-40"
          >
            Reiniciar todo ({totalSamples})
          </button>

          <button
            type="button"
            onClick={onClose}
            className="rounded-2xl bg-[#2B8A6E] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#227058]"
          >
            Listo, volver a practicar
          </button>
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Film,
  Loader2,
  RefreshCw,
  Upload,
  X,
  AlertCircle,
} from "lucide-react";
import {
  SIGN_LIST,
  STORAGE_BUCKET,
  getSignVideoUrl,
  type SignDefinition,
  type SignId,
} from "@/lib/curriculum";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

interface VideoManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface StoredFileMeta {
  name: string;
  size?: number;
  updatedAt?: string;
}

export function VideoManagerModal({ isOpen, onClose }: VideoManagerModalProps) {
  const [filesMap, setFilesMap] = useState<Record<string, StoredFileMeta>>({});
  const [loadingList, setLoadingList] = useState(false);
  const [uploadingId, setUploadingId] = useState<SignId | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [cacheBust, setCacheBust] = useState<number>(() => Date.now());
  const fileInputsRef = useRef<Partial<Record<SignId, HTMLInputElement | null>>>(
    {}
  );

  const configured = isSupabaseConfigured();

  const loadStorageFiles = useCallback(async () => {
    if (!configured) return;
    setLoadingList(true);
    setFeedback(null);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.storage
        .from(STORAGE_BUCKET)
        .list("", { limit: 50 });

      if (error) {
        setFeedback({
          type: "error",
          message: `No pudimos listar el bucket "${STORAGE_BUCKET}": ${error.message}`,
        });
        return;
      }

      const nextMap: Record<string, StoredFileMeta> = {};
      for (const item of data || []) {
        if (!item.name) continue;
        const sizeValue =
          typeof item.metadata?.size === "number"
            ? item.metadata.size
            : undefined;
        nextMap[item.name.toLowerCase()] = {
          name: item.name,
          size: sizeValue,
          updatedAt: item.updated_at || item.created_at || undefined,
        };
      }
      setFilesMap(nextMap);
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof Error
            ? err.message
            : "Ocurrió un error al consultar Supabase Storage.",
      });
    } finally {
      setLoadingList(false);
    }
  }, [configured]);

  useEffect(() => {
    if (isOpen) {
      void loadStorageFiles();
    }
  }, [isOpen, loadStorageFiles]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const handleUploadFile = async (sign: SignDefinition, file: File) => {
    if (!configured) {
      setFeedback({
        type: "error",
        message:
          "Supabase no está configurado en las variables de entorno (.env.local).",
      });
      return;
    }

    setUploadingId(sign.id);
    setFeedback(null);

    try {
      const supabase = createClient();
      const { error } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(sign.fileName, file, {
          upsert: true,
          contentType: file.type || "video/mp4",
          cacheControl: "3600",
        });

      if (error) {
        setFeedback({
          type: "error",
          message: `Error al subir ${sign.fileName}: ${error.message}. Verificá las políticas del bucket "${STORAGE_BUCKET}".`,
        });
        return;
      }

      setCacheBust(Date.now());
      setFeedback({
        type: "success",
        message: `¡Listo! "${sign.fileName}" se subió correctamente a Supabase Storage.`,
      });
      await loadStorageFiles();
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof Error
            ? err.message
            : `No se pudo subir ${sign.fileName}.`,
      });
    } finally {
      setUploadingId(null);
      const input = fileInputsRef.current[sign.id];
      if (input) input.value = "";
    }
  };

  if (!isOpen) return null;

  const uploadedCount = SIGN_LIST.filter(
    (s) => Boolean(filesMap[s.fileName.toLowerCase()])
  ).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E242B]/55 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="video-manager-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-3xl bg-[#FFFBF5] border border-[#EDE4D8] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 py-5 bg-white border-b border-[#EDE4D8]">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFF0EC] text-[#E85D3F]">
              <Film className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="video-manager-title"
                className="text-lg font-extrabold text-[#1E242B]"
              >
                Videos LSA en Supabase Storage
              </h2>
              <p className="text-xs text-[#5C6672] mt-0.5">
                Bucket <code className="font-mono font-semibold text-[#1E242B]">{STORAGE_BUCKET}</code> ·{" "}
                {uploadedCount} de {SIGN_LIST.length} videos subidos
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void loadStorageFiles()}
              disabled={loadingList || !configured}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#EDE4D8] bg-[#FFFBF5] px-3 py-2 text-xs font-semibold text-[#5C6672] hover:text-[#1E242B] hover:border-[#D9CBB9] transition-colors disabled:opacity-50"
              title="Actualizar estado"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loadingList ? "animate-spin" : ""}`}
              />
              Actualizar
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-[#5C6672] hover:bg-[#F5EFE6] hover:text-[#1E242B] transition-colors"
              aria-label="Cerrar gestor de videos"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-4">
          {!configured && (
            <div className="flex items-start gap-3 rounded-2xl border border-[#F4A925]/40 bg-[#FEF6E4] p-4 text-sm text-[#7C4D06]">
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5 text-[#D97706]" />
              <div>
                <p className="font-semibold">Supabase no está configurado todavía</p>
                <p className="text-xs mt-1 leading-relaxed">
                  Configurá <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code> y{" "}
                  <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> para subir los videos al bucket{" "}
                  <code className="font-mono">{STORAGE_BUCKET}</code>.
                </p>
              </div>
            </div>
          )}

          {feedback && (
            <div
              className={`flex items-start gap-3 rounded-2xl border p-3.5 text-sm ${
                feedback.type === "success"
                  ? "border-[#2B8A6E]/30 bg-[#E8F5F0] text-[#1D5E4B]"
                  : "border-[#E85D3F]/30 bg-[#FFF0EC] text-[#B3391E]"
              }`}
            >
              {feedback.type === "success" ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5 text-[#2B8A6E]" />
              ) : (
                <AlertCircle className="h-5 w-5 shrink-0 mt-0.5 text-[#E85D3F]" />
              )}
              <p className="text-xs font-medium leading-relaxed">
                {feedback.message}
              </p>
            </div>
          )}

          <div className="space-y-3">
            {SIGN_LIST.map((sign) => {
              const meta = filesMap[sign.fileName.toLowerCase()];
              const isUploaded = Boolean(meta);
              const isUploading = uploadingId === sign.id;
              const publicUrl = `${getSignVideoUrl(sign.id)}?t=${cacheBust}`;

              return (
                <div
                  key={sign.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#EDE4D8] bg-white p-4 transition-shadow hover:shadow-xs"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-2xl"
                      style={{ backgroundColor: sign.bgColor }}
                    >
                      {sign.emoji}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-[#1E242B]">
                          {sign.displayLabel}
                        </span>
                        <code className="rounded-md bg-[#F5EFE6] px-1.5 py-0.5 text-[11px] font-mono text-[#5C6672]">
                          {sign.fileName}
                        </code>
                        {isUploaded ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F5F0] px-2 py-0.5 text-[11px] font-bold text-[#2B8A6E]">
                            <CheckCircle2 className="h-3 w-3" />
                            Subido
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF6E4] px-2 py-0.5 text-[11px] font-bold text-[#B45309]">
                            <Clock className="h-3 w-3" />
                            Pendiente
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#5C6672] mt-1 truncate">
                        {meta?.size
                          ? `Tamaño: ${(meta.size / (1024 * 1024)).toFixed(2)} MB`
                          : sign.visualCue}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {isUploaded && (
                      <a
                        href={publicUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-xl border border-[#EDE4D8] bg-[#FFFBF5] px-3 py-2 text-xs font-semibold text-[#5C6672] hover:text-[#1E242B] hover:border-[#D9CBB9] transition-colors"
                      >
                        Ver
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}

                    <input
                      ref={(el) => {
                        fileInputsRef.current[sign.id] = el;
                      }}
                      type="file"
                      accept="video/mp4,video/webm,video/quicktime,video/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          void handleUploadFile(sign, file);
                        }
                      }}
                    />

                    <button
                      type="button"
                      disabled={isUploading || !configured}
                      onClick={() => fileInputsRef.current[sign.id]?.click()}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all disabled:opacity-50 ${
                        isUploaded
                          ? "border border-[#EDE4D8] bg-white text-[#1E242B] hover:bg-[#F5EFE6]"
                          : "bg-[#E85D3F] text-white hover:bg-[#D14B2E] shadow-xs"
                      }`}
                    >
                      {isUploading ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Subiendo...
                        </>
                      ) : (
                        <>
                          <Upload className="h-3.5 w-3.5" />
                          {isUploaded ? "Reemplazar" : "Subir .mp4"}
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <p className="text-[11px] text-[#5C6672] leading-relaxed bg-[#F5EFE6]/70 rounded-2xl px-4 py-3">
            Cada archivo se guarda con su nombre exacto (<code className="font-mono">mama.mp4</code>,{" "}
            <code className="font-mono">papa.mp4</code>, <code className="font-mono">casa.mp4</code>,{" "}
            <code className="font-mono">familia.mp4</code>) usando <code className="font-mono">upsert: true</code> para que las lecciones y la práctica en cámara los reproduzcan al instante.
          </p>
        </div>
      </div>
    </div>
  );
}

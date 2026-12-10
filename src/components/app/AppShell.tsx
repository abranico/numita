"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Compass,
  Film,
  Flame,
  Home,
  LogIn,
  LogOut,
  Users,
  Zap,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import {
  fetchUserProgress,
  type UserProgressState,
} from "@/lib/progress";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { VideoManagerModal } from "@/components/app/VideoManagerModal";

interface AppShellProps {
  children: React.ReactNode;
}

const DEFAULT_PROGRESS: UserProgressState = {
  userId: null,
  displayName: "Visitante",
  email: null,
  isAnonymous: true,
  totalXp: 0,
  streakDays: 1,
  completedLessonIds: [],
};

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [progress, setProgress] = useState<UserProgressState>(DEFAULT_PROGRESS);
  const [loadingUser, setLoadingUser] = useState(true);
  const [signingOut, setSigningOut] = useState(false);
  const [videoModalOpen, setVideoModalOpen] = useState(false);

  const loadProgress = useCallback(async () => {
    try {
      const data = await fetchUserProgress();
      setProgress(data);
    } catch {
      // Keep default fallback silently
    } finally {
      setLoadingUser(false);
    }
  }, []);

  useEffect(() => {
    void loadProgress();
  }, [loadProgress, pathname]);

  const handleSignOut = async () => {
    if (!isSupabaseConfigured()) {
      router.push("/");
      return;
    }
    setSigningOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.push("/");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  const isLearnActive =
    pathname === "/app" ||
    pathname.startsWith("/app/leccion") ||
    pathname.startsWith("/app/practica");
  const isConnectActive = pathname.startsWith("/app/conectar");

  const isAuthenticated = Boolean(progress.userId);
  const initial = (progress.displayName || "N").trim().charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-[#FFFBF5] text-[#1E242B]">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 lg:flex-col border-r border-[#EDE4D8] bg-white/90 backdrop-blur-xs z-30">
        {/* Brand */}
        <div className="px-5 pt-6 pb-5 border-b border-[#F3ECE2]">
          <BrandLogo href="/app" size="md" showTagline />
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3.5 py-5 space-y-1.5" aria-label="Navegación principal">
          <Link
            href="/app"
            className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold transition-all ${
              isLearnActive
                ? "bg-[#FFF0EC] text-[#E85D3F] border border-[#E85D3F]/20 shadow-2xs"
                : "text-[#5C6672] hover:bg-[#F5EFE6]/70 hover:text-[#1E242B] border border-transparent"
            }`}
          >
            <Compass className="h-5 w-5 shrink-0" />
            <span>Aprender</span>
          </Link>

          <Link
            href="/app/conectar"
            className={`flex items-center justify-between gap-2 rounded-2xl px-4 py-3 text-sm font-bold transition-all ${
              isConnectActive
                ? "bg-[#E8F5F0] text-[#2B8A6E] border border-[#2B8A6E]/25 shadow-2xs"
                : "text-[#5C6672] hover:bg-[#F5EFE6]/70 hover:text-[#1E242B] border border-transparent"
            }`}
          >
            <span className="flex items-center gap-3">
              <Users className="h-5 w-5 shrink-0" />
              <span>Conectar</span>
            </span>
            <span className="rounded-full bg-[#FEF6E4] border border-[#F4A925]/35 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-[#B45309]">
              Pronto
            </span>
          </Link>

          <Link
            href="/"
            className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold text-[#5C6672] hover:bg-[#F5EFE6]/70 hover:text-[#1E242B] border border-transparent transition-all"
          >
            <Home className="h-5 w-5 shrink-0" />
            <span>Inicio</span>
          </Link>

          <div className="pt-4 mt-4 border-t border-[#F3ECE2]">
            <button
              type="button"
              onClick={() => setVideoModalOpen(true)}
              className="w-full flex items-center justify-between gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold text-[#5C6672] hover:bg-[#F5EFE6] hover:text-[#1E242B] transition-colors border border-dashed border-[#DED3C4]"
            >
              <span className="flex items-center gap-2.5">
                <Film className="h-4 w-4 text-[#E85D3F]" />
                <span>Videos LSA</span>
              </span>
              <span className="text-[10px] font-semibold text-[#8A94A0]">
                Storage
              </span>
            </button>
          </div>
        </nav>

        {/* User Profile & Stats */}
        <div className="p-4 border-t border-[#F3ECE2] bg-[#FFFBF5]/70 space-y-3">
          {/* Stats strip */}
          <div className="grid grid-cols-2 gap-2">
            <div className="flex items-center gap-2 rounded-xl bg-white border border-[#EDE4D8] px-3 py-2">
              <Zap className="h-4 w-4 text-[#F4A925] fill-[#F4A925] shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-[#1E242B] leading-none">
                  {loadingUser ? "—" : progress.totalXp}
                </p>
                <p className="text-[10px] font-medium text-[#5C6672] mt-0.5">
                  XP total
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-xl bg-white border border-[#EDE4D8] px-3 py-2">
              <Flame className="h-4 w-4 text-[#E85D3F] fill-[#E85D3F] shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-[#1E242B] leading-none">
                  {loadingUser ? "—" : progress.streakDays}
                </p>
                <p className="text-[10px] font-medium text-[#5C6672] mt-0.5">
                  {progress.streakDays === 1 ? "día racha" : "días racha"}
                </p>
              </div>
            </div>
          </div>

          {/* User identity */}
          <div className="flex items-center gap-2.5 px-1">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E85D3F] text-sm font-extrabold text-white">
              {initial}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-[#1E242B] truncate">
                {progress.displayName}
              </p>
              <p className="text-[11px] text-[#5C6672] truncate">
                {progress.email
                  ? progress.email
                  : isAuthenticated
                  ? "Sesión de prueba"
                  : "Modo visitante"}
              </p>
            </div>
          </div>

          {/* Auth Action */}
          {isAuthenticated ? (
            <button
              type="button"
              onClick={() => void handleSignOut()}
              disabled={signingOut}
              className="w-full flex items-center justify-center gap-2 rounded-xl border border-[#EDE4D8] bg-white px-3 py-2 text-xs font-bold text-[#5C6672] hover:text-[#E85D3F] hover:border-[#E85D3F]/30 hover:bg-[#FFF0EC]/50 transition-colors disabled:opacity-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{signingOut ? "Cerrando..." : "Cerrar sesión"}</span>
            </button>
          ) : (
            <Link
              href="/auth"
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#1E242B] px-3 py-2 text-xs font-bold text-white hover:bg-[#2F3740] transition-colors"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Iniciar sesión</span>
            </Link>
          )}
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="sticky top-0 z-30 flex lg:hidden items-center justify-between gap-2 border-b border-[#EDE4D8] bg-white/95 backdrop-blur-sm px-4 py-3">
        <BrandLogo href="/app" size="sm" />

        <div className="flex items-center gap-2">
          <div className="inline-flex items-center gap-1 rounded-full bg-[#FEF6E4] px-2.5 py-1 text-xs font-extrabold text-[#B45309]">
            <Zap className="h-3.5 w-3.5 text-[#F4A925] fill-[#F4A925]" />
            <span>{progress.totalXp}</span>
          </div>
          <div className="inline-flex items-center gap-1 rounded-full bg-[#FFF0EC] px-2.5 py-1 text-xs font-extrabold text-[#E85D3F]">
            <Flame className="h-3.5 w-3.5 text-[#E85D3F] fill-[#E85D3F]" />
            <span>{progress.streakDays}</span>
          </div>
          <button
            type="button"
            onClick={() => setVideoModalOpen(true)}
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#EDE4D8] bg-[#FFFBF5] text-[#5C6672] hover:text-[#E85D3F] transition-colors"
            title="Videos LSA en Supabase Storage"
            aria-label="Abrir gestor de videos LSA"
          >
            <Film className="h-4 w-4" />
          </button>
          {isAuthenticated ? (
            <button
              type="button"
              onClick={() => void handleSignOut()}
              disabled={signingOut}
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#EDE4D8] bg-[#FFFBF5] text-[#5C6672] hover:text-[#E85D3F] transition-colors"
              title="Cerrar sesión"
              aria-label="Cerrar sesión"
            >
              <LogOut className="h-4 w-4" />
            </button>
          ) : (
            <Link
              href="/auth"
              className="inline-flex items-center gap-1 rounded-xl bg-[#1E242B] px-2.5 py-1.5 text-xs font-bold text-white"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Entrar</span>
            </Link>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="lg:pl-64 pb-24 lg:pb-12 min-h-screen">{children}</main>

      {/* Mobile Bottom Navigation */}
      <nav
        className="fixed bottom-0 inset-x-0 z-30 flex lg:hidden items-center justify-around border-t border-[#EDE4D8] bg-white/95 backdrop-blur-sm px-2 py-2"
        aria-label="Navegación móvil"
      >
        <Link
          href="/app"
          className={`flex flex-col items-center gap-1 rounded-xl px-4 py-1.5 text-xs font-bold transition-colors ${
            isLearnActive ? "text-[#E85D3F]" : "text-[#5C6672]"
          }`}
        >
          <Compass className="h-5 w-5" />
          <span>Aprender</span>
        </Link>

        <Link
          href="/app/conectar"
          className={`relative flex flex-col items-center gap-1 rounded-xl px-4 py-1.5 text-xs font-bold transition-colors ${
            isConnectActive ? "text-[#2B8A6E]" : "text-[#5C6672]"
          }`}
        >
          <Users className="h-5 w-5" />
          <span>Conectar</span>
          <span className="absolute -top-0.5 right-0 rounded-full bg-[#FEF6E4] border border-[#F4A925]/40 px-1.5 py-0.2 text-[9px] font-extrabold text-[#B45309]">
            Pronto
          </span>
        </Link>

        <Link
          href="/"
          className="flex flex-col items-center gap-1 rounded-xl px-4 py-1.5 text-xs font-bold text-[#5C6672] transition-colors"
        >
          <Home className="h-5 w-5" />
          <span>Inicio</span>
        </Link>
      </nav>

      {/* Video Manager Modal */}
      <VideoManagerModal
        isOpen={videoModalOpen}
        onClose={() => setVideoModalOpen(false)}
      />
    </div>
  );
}

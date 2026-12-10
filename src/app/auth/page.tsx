"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Flame,
  Loader2,
  LogOut,
  Mail,
  Lock,
  Sparkles,
  User as UserIcon,
  AlertCircle,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { BrandLogo } from "@/components/BrandLogo";
import { NumitaMascot } from "@/components/NumitaMascot";

type AuthTab = "signin" | "signup";

function translateAuthError(message: string): string {
  const lower = message.toLowerCase();

  if (lower.includes("invalid login credentials")) {
    return "El email o la contraseña no coinciden. Revisalos e intentá de nuevo.";
  }
  if (lower.includes("email not confirmed")) {
    return "Todavía falta confirmar tu email. Revisá tu casilla (y spam) o ingresá con Google.";
  }
  if (lower.includes("user already registered") || lower.includes("already been registered")) {
    return "Ya existe una cuenta con ese email. Probá iniciar sesión en la otra pestaña.";
  }
  if (lower.includes("password should be at least")) {
    return "La contraseña debe tener al menos 6 caracteres.";
  }
  if (lower.includes("unable to validate email address") || lower.includes("invalid email")) {
    return "Ingresá un email válido (por ejemplo, nombre@correo.com).";
  }
  if (lower.includes("provider is not enabled")) {
    return "El inicio de sesión con Google todavía no está activado en Supabase. Activalo en Authentication → Providers → Google.";
  }
  if (lower.includes("rate limit") || lower.includes("too many requests")) {
    return "Hiciste demasiados intentos seguidos. Esperá unos segundos y volvé a probar.";
  }
  if (lower.includes("failed to fetch") || lower.includes("network")) {
    return "No pudimos conectarnos con Supabase. Revisá tu conexión e intentá de nuevo.";
  }

  return message || "Ocurrió un error inesperado. Intentá de nuevo en unos segundos.";
}

export default function AuthPage() {
  const router = useRouter();
  const supabaseReady = isSupabaseConfigured();

  const [activeTab, setActiveTab] = useState<AuthTab>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [checkingSession, setCheckingSession] = useState(true);
  const [activeUser, setActiveUser] = useState<User | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmationEmail, setConfirmationEmail] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function checkActiveSession() {
      if (!supabaseReady) {
        if (mounted) setCheckingSession(false);
        return;
      }

      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (mounted) {
          setActiveUser(user ?? null);
        }
      } catch {
        // Ignoramos errores al chequear sesión inicial
      } finally {
        if (mounted) setCheckingSession(false);
      }
    }

    checkActiveSession();

    return () => {
      mounted = false;
    };
  }, [supabaseReady]);

  function handleTabChange(tab: AuthTab) {
    setActiveTab(tab);
    setErrorMessage(null);
    setConfirmationEmail(null);
  }

  async function upsertProfileSafely(userId: string, name?: string) {
    try {
      const supabase = createClient();
      const trimmed = name?.trim();
      const payload: { id: string; display_name?: string } = { id: userId };
      if (trimmed) {
        payload.display_name = trimmed;
      }
      await supabase.from("profiles").upsert(payload, { onConflict: "id" });
    } catch {
      // No bloqueamos el ingreso si la tabla profiles aún no existe o falla el upsert
    }
  }

  async function handleEmailSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMessage(null);
    setConfirmationEmail(null);

    if (!supabaseReady) {
      setErrorMessage(
        "Supabase todavía no está configurado en este entorno. Revisá tus variables de entorno."
      );
      return;
    }

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setErrorMessage("Completá tu email y contraseña para continuar.");
      return;
    }

    if (activeTab === "signup" && password.length < 6) {
      setErrorMessage("Elegí una contraseña de al menos 6 caracteres.");
      return;
    }

    setSubmitting(true);

    try {
      const supabase = createClient();

      if (activeTab === "signin") {
        const { error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });

        if (error) {
          setErrorMessage(translateAuthError(error.message));
          return;
        }

        router.push("/app");
        router.refresh();
      } else {
        const trimmedName = displayName.trim();
        const redirectTo =
          typeof window !== "undefined"
            ? `${window.location.origin}/auth/callback`
            : undefined;

        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            emailRedirectTo: redirectTo,
            data: trimmedName ? { display_name: trimmedName } : undefined,
          },
        });

        if (error) {
          setErrorMessage(translateAuthError(error.message));
          return;
        }

        if (data.session && data.user) {
          await upsertProfileSafely(data.user.id, trimmedName || undefined);
          router.push("/app");
          router.refresh();
          return;
        }

        // Supabase requiere confirmación de email
        setConfirmationEmail(cleanEmail);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      setErrorMessage(translateAuthError(msg));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogleSignIn() {
    setErrorMessage(null);
    setConfirmationEmail(null);

    if (!supabaseReady) {
      setErrorMessage(
        "Supabase todavía no está configurado en este entorno. Revisá tus variables de entorno."
      );
      return;
    }

    setGoogleLoading(true);

    try {
      const supabase = createClient();
      const redirectTo =
        typeof window !== "undefined"
          ? `${window.location.origin}/auth/callback`
          : undefined;

      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo,
        },
      });

      if (error) {
        setErrorMessage(translateAuthError(error.message));
        setGoogleLoading(false);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      setErrorMessage(translateAuthError(msg));
      setGoogleLoading(false);
    }
  }

  async function handleSignOut() {
    if (!supabaseReady) {
      setActiveUser(null);
      return;
    }

    setSigningOut(true);
    setErrorMessage(null);

    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      setActiveUser(null);
      router.refresh();
    } catch {
      setErrorMessage("No pudimos cerrar la sesión. Intentá recargar la página.");
    } finally {
      setSigningOut(false);
    }
  }

  const mascotMood = activeUser
    ? "cheering"
    : submitting || googleLoading
    ? "thinking"
    : "waving";

  const isBusy = submitting || googleLoading || signingOut;

  return (
    <div className="min-h-screen bg-[#FFFBF5] text-[#1E242B] flex flex-col lg:flex-row">
      {/* Panel izquierdo: Bienvenida + Mascota (visible en desktop) */}
      <aside className="hidden lg:flex lg:w-[46%] xl:w-[48%] relative overflow-hidden bg-gradient-to-br from-[#FFF4EB] via-[#FFFBF5] to-[#E8F5F0] border-r border-[#EDE6DC] p-10 xl:p-14 flex-col justify-between">
        {/* Formas decorativas suaves */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-[#F4A925]/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -right-20 h-80 w-80 rounded-full bg-[#2B8A6E]/15 blur-3xl"
        />

        <div className="relative z-10">
          <BrandLogo href="/" size="lg" showTagline />
        </div>

        <div className="relative z-10 my-auto py-8 max-w-md">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#FFFFFF] border border-[#EDE6DC] px-3.5 py-1.5 text-xs font-semibold text-[#2B8A6E] shadow-xs mb-6">
            <Sparkles className="h-3.5 w-3.5 text-[#F4A925]" />
            Lengua de Señas Argentina · Unidad 1
          </div>

          <div className="flex items-center gap-5 mb-6">
            <div className="shrink-0 rounded-3xl bg-[#FFFFFF] border border-[#EDE6DC] p-3 shadow-sm">
              <NumitaMascot
                mood={mascotMood}
                size={112}
                className="animate-float"
              />
            </div>
            <div className="relative rounded-2xl bg-[#FFFFFF] border border-[#EDE6DC] px-4 py-3.5 shadow-xs">
              <p className="text-sm font-semibold text-[#1E242B] leading-snug">
                ¡Hola! Qué bueno verte por acá 👋
              </p>
              <p className="text-xs text-[#5C6672] mt-1 leading-relaxed">
                Tu progreso en la Unidad 1 y tus XP se guardan en tiempo real con
                Supabase.
              </p>
            </div>
          </div>

          <h1 className="text-3xl xl:text-4xl font-extrabold tracking-tight text-[#1E242B] leading-[1.15]">
            Aprendé a comunicarte en LSA, paso a paso.
          </h1>
          <p className="mt-3.5 text-[15px] text-[#5C6672] leading-relaxed">
            Iniciá sesión para conservar tu racha, tus lecciones completadas y
            tus puntos de experiencia desde cualquier dispositivo.
          </p>

          <ul className="mt-7 space-y-3">
            <li className="flex items-center gap-3 text-sm text-[#1E242B]">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#FFF0EC] text-[#E85D3F]">
                <Flame className="h-4 w-4" />
              </span>
              <span>XP y progreso sincronizados al instante</span>
            </li>
            <li className="flex items-center gap-3 text-sm text-[#1E242B]">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#E8F5F0] text-[#2B8A6E]">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <span>Acceso seguro con Google o email mediante Supabase Auth</span>
            </li>
            <li className="flex items-center gap-3 text-sm text-[#1E242B]">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#FEF6E4] text-[#D98A0C]">
                <Zap className="h-4 w-4" />
              </span>
              <span>Práctica interactiva y Comprehensible Input desde el minuto 1</span>
            </li>
          </ul>
        </div>

        <div className="relative z-10 text-xs text-[#5C6672]">
          Hecho con cariño para acercar la Lengua de Señas Argentina a todos.
        </div>
      </aside>

      {/* Panel derecho: Formulario de autenticación */}
      <main className="flex-1 flex flex-col justify-between px-5 py-6 sm:px-8 lg:px-12 xl:px-16">
        {/* Barra superior: volver a la landing */}
        <div className="w-full max-w-md mx-auto flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5C6672] hover:text-[#1E242B] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver al inicio
          </Link>

          <div className="lg:hidden">
            <BrandLogo href="/" size="sm" />
          </div>
        </div>

        {/* Contenido principal centrado */}
        <div className="w-full max-w-md mx-auto my-auto py-8">
          {/* Encabezado mobile con mascota */}
          <div className="lg:hidden flex items-center gap-4 mb-6 rounded-2xl bg-[#FFFFFF] border border-[#EDE6DC] p-4 shadow-xs">
            <NumitaMascot
              mood={mascotMood}
              size={64}
              className="shrink-0 animate-float"
            />
            <div>
              <p className="text-sm font-bold text-[#1E242B]">
                ¡Te damos la bienvenida a Numita!
              </p>
              <p className="text-xs text-[#5C6672] mt-0.5 leading-relaxed">
                Tu progreso en la Unidad 1 y tus XP se guardan en tiempo real con
                Supabase.
              </p>
            </div>
          </div>

          {/* Tarjeta principal */}
          <div className="rounded-3xl bg-[#FFFFFF] border border-[#EDE6DC] p-6 sm:p-8 shadow-sm">
            {checkingSession ? (
              <div className="py-12 flex flex-col items-center justify-center gap-3 text-center">
                <Loader2 className="h-7 w-7 animate-spin text-[#E85D3F]" />
                <p className="text-sm font-medium text-[#5C6672]">
                  Chequeando tu sesión...
                </p>
              </div>
            ) : activeUser ? (
              /* Estado: el usuario ya tiene sesión activa */
              <div className="space-y-5 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E8F5F0] text-[#2B8A6E]">
                  <CheckCircle2 className="h-7 w-7" />
                </div>

                <div>
                  <h2 className="text-2xl font-extrabold text-[#1E242B]">
                    ¡Ya estás adentro!
                  </h2>
                  <p className="mt-1.5 text-sm text-[#5C6672]">
                    Tenés una sesión activa como{" "}
                    <span className="font-semibold text-[#1E242B]">
                      {activeUser.is_anonymous
                        ? "Invitado (Demo)"
                        : activeUser.email || "Estudiante de Numita"}
                    </span>
                    .
                  </p>
                </div>

                {errorMessage && (
                  <div
                    role="alert"
                    className="rounded-2xl bg-[#FFF0EC] border border-[#F8C8BC] px-4 py-3 text-left text-sm text-[#B83B20] flex items-start gap-2.5"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <div className="space-y-3 pt-1">
                  <Link
                    href="/app"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#E85D3F] hover:bg-[#D14B2E] text-white font-bold px-5 py-3.5 text-sm shadow-xs transition-colors"
                  >
                    Ir directo a mis lecciones
                    <ArrowRight className="h-4 w-4" />
                  </Link>

                  <button
                    type="button"
                    onClick={handleSignOut}
                    disabled={signingOut}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#FFFBF5] hover:bg-[#F5EFE6] border border-[#EDE6DC] text-[#5C6672] hover:text-[#1E242B] font-semibold px-5 py-3 text-sm transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    {signingOut ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <LogOut className="h-4 w-4" />
                    )}
                    Usar otra cuenta (cerrar sesión)
                  </button>
                </div>
              </div>
            ) : (
              /* Estado: sin sesión activa */
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-extrabold tracking-tight text-[#1E242B]">
                    {activeTab === "signin"
                      ? "Iniciá sesión en Numita"
                      : "Creá tu cuenta gratis"}
                  </h2>
                  <p className="mt-1 text-sm text-[#5C6672]">
                    {activeTab === "signin"
                      ? "Retomá la Unidad 1 justo donde la dejaste."
                      : "Empezá a sumar XP y guardá tu avance en la nube."}
                  </p>
                </div>

                {/* Acceso con Google */}
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={isBusy}
                  className="w-full inline-flex items-center justify-center gap-3 rounded-2xl bg-[#FFFFFF] hover:bg-[#FFFBF5] border border-[#DED4C7] hover:border-[#C9BCAE] text-[#1E242B] font-bold px-4 py-3.5 text-sm shadow-xs transition-all disabled:opacity-60 cursor-pointer"
                >
                  {googleLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin text-[#E85D3F]" />
                      Conectando con Google...
                    </>
                  ) : (
                    <>
                      <svg
                        className="h-5 w-5 shrink-0"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path
                          fill="#4285F4"
                          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                        />
                      </svg>
                      Continuar con Google
                    </>
                  )}
                </button>

                {/* Separador */}
                <div className="relative flex items-center">
                  <div className="flex-grow border-t border-[#EDE6DC]" />
                  <span className="mx-3 shrink-0 text-xs font-medium text-[#5C6672]">
                    o continuá con tu email
                  </span>
                  <div className="flex-grow border-t border-[#EDE6DC]" />
                </div>

                {/* Tabs Iniciar sesión / Crear cuenta */}
                <div
                  role="tablist"
                  aria-label="Modo de autenticación"
                  className="grid grid-cols-2 rounded-2xl bg-[#F5EFE6] p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "signin"}
                    onClick={() => handleTabChange("signin")}
                    className={`rounded-xl py-2.5 text-sm font-bold transition-all cursor-pointer ${
                      activeTab === "signin"
                        ? "bg-[#FFFFFF] text-[#1E242B] shadow-xs"
                        : "text-[#5C6672] hover:text-[#1E242B]"
                    }`}
                  >
                    Iniciar sesión
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "signup"}
                    onClick={() => handleTabChange("signup")}
                    className={`rounded-xl py-2.5 text-sm font-bold transition-all cursor-pointer ${
                      activeTab === "signup"
                        ? "bg-[#FFFFFF] text-[#1E242B] shadow-xs"
                        : "text-[#5C6672] hover:text-[#1E242B]"
                    }`}
                  >
                    Crear cuenta
                  </button>
                </div>

                {/* Aviso de confirmación de email */}
                {confirmationEmail && (
                  <div
                    role="status"
                    className="rounded-2xl bg-[#FEF6E4] border border-[#F4A925]/45 p-4 text-sm text-[#1E242B] space-y-3"
                  >
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-[#2B8A6E] mt-0.5" />
                      <div>
                        <p className="font-bold">¡Revisá tu casilla de correo!</p>
                        <p className="text-xs text-[#5C6672] mt-1 leading-relaxed">
                          Te enviamos un enlace de confirmación a{" "}
                          <span className="font-semibold text-[#1E242B]">
                            {confirmationEmail}
                          </span>
                          . Apenas lo abras vas a entrar directo a Numita.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Mensajes de error */}
                {errorMessage && (
                  <div
                    role="alert"
                    className="rounded-2xl bg-[#FFF0EC] border border-[#F8C8BC] p-4 text-sm text-[#B83B20] space-y-3"
                  >
                    <div className="flex items-start gap-2.5">
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                      <p className="text-xs sm:text-sm leading-relaxed">
                        {errorMessage}
                      </p>
                    </div>
                  </div>
                )}

                {/* Formulario Email + Contraseña */}
                <form onSubmit={handleEmailSubmit} className="space-y-4" noValidate>
                  {activeTab === "signup" && (
                    <div>
                      <label
                        htmlFor="display-name"
                        className="block text-xs font-bold text-[#1E242B] mb-1.5"
                      >
                        Tu nombre{" "}
                        <span className="font-normal text-[#5C6672]">
                          (opcional)
                        </span>
                      </label>
                      <div className="relative">
                        <UserIcon className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5C6672]" />
                        <input
                          id="display-name"
                          name="displayName"
                          type="text"
                          autoComplete="name"
                          placeholder="Ej. Sofi, Mateo..."
                          value={displayName}
                          onChange={(e) => setDisplayName(e.target.value)}
                          disabled={isBusy}
                          className="w-full rounded-xl border border-[#EDE6DC] bg-[#FFFBF5] pl-10 pr-4 py-3 text-sm text-[#1E242B] placeholder:text-[#5C6672]/70 focus:border-[#E85D3F] focus:bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#E85D3F]/20 transition-all disabled:opacity-60"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="email"
                      className="block text-xs font-bold text-[#1E242B] mb-1.5"
                    >
                      Email
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5C6672]" />
                      <input
                        id="email"
                        name="email"
                        type="email"
                        required
                        autoComplete="email"
                        placeholder="tu@email.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        disabled={isBusy}
                        className="w-full rounded-xl border border-[#EDE6DC] bg-[#FFFBF5] pl-10 pr-4 py-3 text-sm text-[#1E242B] placeholder:text-[#5C6672]/70 focus:border-[#E85D3F] focus:bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#E85D3F]/20 transition-all disabled:opacity-60"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="password"
                      className="block text-xs font-bold text-[#1E242B] mb-1.5"
                    >
                      Contraseña
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5C6672]" />
                      <input
                        id="password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        required
                        minLength={6}
                        autoComplete={
                          activeTab === "signin"
                            ? "current-password"
                            : "new-password"
                        }
                        placeholder={
                          activeTab === "signin"
                            ? "Tu contraseña"
                            : "Mínimo 6 caracteres"
                        }
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        disabled={isBusy}
                        className="w-full rounded-xl border border-[#EDE6DC] bg-[#FFFBF5] pl-10 pr-11 py-3 text-sm text-[#1E242B] placeholder:text-[#5C6672]/70 focus:border-[#E85D3F] focus:bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#E85D3F]/20 transition-all disabled:opacity-60"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={
                          showPassword
                            ? "Ocultar contraseña"
                            : "Mostrar contraseña"
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#5C6672] hover:text-[#1E242B] transition-colors cursor-pointer"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isBusy}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#E85D3F] hover:bg-[#D14B2E] text-white font-bold px-5 py-3.5 text-sm shadow-xs transition-colors disabled:opacity-60 cursor-pointer mt-2"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        {activeTab === "signin"
                          ? "Ingresando..."
                          : "Creando tu cuenta..."}
                      </>
                    ) : activeTab === "signin" ? (
                      <>
                        Iniciar sesión
                        <ArrowRight className="h-4 w-4" />
                      </>
                    ) : (
                      <>
                        Crear cuenta y empezar
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>

        {/* Footer liviano */}
        <div className="w-full max-w-md mx-auto text-center text-xs text-[#5C6672]">
          Al continuar, tu progreso se vincula de forma segura con Supabase Auth.
        </div>
      </main>
    </div>
  );
}

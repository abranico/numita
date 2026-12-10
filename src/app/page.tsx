import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Compass,
  Eye,
  HeartHandshake,
  Lock,
  PlayCircle,
  Sparkles,
  Users,
  Video,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { NumitaMascot } from "@/components/NumitaMascot";
import { HeroPreviewCard } from "@/components/landing/HeroPreviewCard";
import { CURRICULUM_UNITS } from "@/lib/curriculum";

const METHOD_PILLARS = [
  {
    icon: Eye,
    badge: "Paso 1 · Comprensión",
    title: "Comprender antes de memorizar",
    description:
      "Empezás mirando videos reales en contexto visual, sin listas eternas de vocabulario aislado ni traducciones palabra por palabra.",
    accentBg: "bg-[#FFF0EC]",
    accentText: "text-[#E85D3F]",
  },
  {
    icon: Compass,
    badge: "Paso 2 · Progresión",
    title: "Progresión real",
    description:
      "Pasás de señas cotidianas a pequeñas historias y conversaciones reales, retirando los apoyos escritos de manera gradual a medida que ganás confianza.",
    accentBg: "bg-[#FEF6E4]",
    accentText: "text-[#C57D0B]",
  },
  {
    icon: Camera,
    badge: "Paso 3 · Práctica activa",
    title: "Práctica guiada con cámara e IA",
    description:
      "Usá la detección de manos en vivo como apoyo para practicar desde casa, siempre respetando que la LSA es una lengua natural con gramática y expresión propias.",
    accentBg: "bg-[#E8F5F0]",
    accentText: "text-[#2B8A6E]",
  },
] as const;

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#FFFBF5] text-[#1E242B]">
      {/* 1. Navbar limpia */}
      <header className="sticky top-0 z-40 border-b border-[#EDE6DC] bg-[#FFFBF5]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <BrandLogo href="/" size="md" />

          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5C6672]"
          >
            <a
              href="#metodo"
              className="hover:text-[#1E242B] transition-colors"
            >
              El método
            </a>
            <a
              href="#camino"
              className="hover:text-[#1E242B] transition-colors"
            >
              Camino de aprendizaje
            </a>
            <a
              href="#vision"
              className="hover:text-[#1E242B] transition-colors"
            >
              Visión
            </a>
          </nav>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              href="/auth"
              className="rounded-xl px-3.5 py-2 text-sm font-semibold text-[#1E242B] hover:bg-[#F5EFE6] transition-colors"
            >
              Ingresar
            </Link>
            <Link
              href="/auth"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#E85D3F] px-4 py-2 text-sm font-bold text-white shadow-xs hover:bg-[#D14B2E] transition-colors"
            >
              Empezar gratis
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* 2. Hero potente */}
        <section className="relative overflow-hidden pt-12 pb-16 sm:pt-16 sm:pb-24 lg:pt-20 lg:pb-28">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
              {/* Columna izquierda */}
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#F5D6CC] bg-[#FFF0EC] px-3.5 py-1.5 text-xs font-bold tracking-wide text-[#D14B2E]">
                  <Sparkles className="h-3.5 w-3.5" />
                  Lengua de Señas Argentina · MVP Hackathon
                </div>

                <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-[#1E242B] sm:text-5xl lg:text-[3.4rem] lg:leading-[1.08]">
                  No memorices señas,{" "}
                  <span className="text-[#E85D3F]">aprendé a comunicarte.</span>
                </h1>

                <p className="mt-5 max-w-xl text-base leading-relaxed text-[#5C6672] sm:text-lg">
                  La Lengua de Señas Argentina (LSA) es una lengua natural que
                  vive en nuestra propia comunidad, no un diccionario de gestos
                  aislados. Con Numita empezás comprendiendo señas en contexto
                  real y luego las practicás a tu ritmo.
                </p>

                <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
                  <Link
                    href="/auth"
                    className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#E85D3F] px-6 py-3.5 text-base font-bold text-white shadow-[0_10px_25px_-10px_rgba(232,93,63,0.6)] hover:bg-[#D14B2E] transition-all"
                  >
                    Empezar Unidad 1
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <a
                    href="#metodo"
                    className="inline-flex items-center justify-center gap-2 rounded-2xl border border-[#EDE6DC] bg-white px-6 py-3.5 text-base font-semibold text-[#1E242B] hover:border-[#D9CFC2] hover:bg-[#F5EFE6]/60 transition-colors"
                  >
                    <PlayCircle className="h-4 w-4 text-[#E85D3F]" />
                    Ver cómo funciona
                  </a>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#5C6672]">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-[#2B8A6E]" />
                    Inspirado en Comprehensible Input
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-[#2B8A6E]" />
                    Videos reales + cámara en vivo
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-[#2B8A6E]" />
                    Acceso gratuito a la Unidad 1
                  </span>
                </div>
              </div>

              {/* Columna derecha */}
              <div className="lg:col-span-5">
                <HeroPreviewCard />
              </div>
            </div>
          </div>
        </section>

        {/* 3. La reflexión (Por qué Numita) */}
        <section className="py-14 sm:py-20">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-[2rem] border border-[#EDE6DC] bg-[#F5EFE6] px-6 py-10 sm:px-12 sm:py-14">
              <div className="max-w-3xl">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#5C6672] border border-[#EDE6DC]">
                  Por qué nace Numita
                </span>

                <h2 className="mt-5 text-2xl font-extrabold tracking-tight text-[#1E242B] sm:text-3xl lg:text-4xl lg:leading-[1.2]">
                  Cuando pensamos en aprender un idioma, solemos imaginar
                  inglés, francés o italiano…
                </h2>

                <p className="mt-4 text-lg font-semibold leading-relaxed text-[#E85D3F] sm:text-xl">
                  ¿Y la lengua que vive todos los días en nuestra propia
                  comunidad?
                </p>

                <div className="mt-5 space-y-4 text-base leading-relaxed text-[#5C6672]">
                  <p>
                    La Lengua de Señas Argentina tiene su propia historia,
                    cultura y estructura gramatical. Sin embargo, para muchas
                    personas oyentes acercarse por primera vez resulta difícil:
                    los recursos suelen reducirse a glosarios sueltos o
                    alfabetos dactilológicos que no enseñan a comprender ni a
                    sostener un intercambio real.
                  </p>
                  <p>
                    Numita propone una puerta de entrada cálida, respetuosa y
                    progresiva: que aprendas LSA como se adquiere cualquier
                    lengua viva, entendiendo mensajes con sentido desde el
                    primer minuto.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Diferencial pedagógico — Comprehensible Input */}
        <section id="metodo" className="scroll-mt-20 py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF6E4] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#A96B07]">
                El método
              </span>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#1E242B] sm:text-4xl">
                Aprendé con Comprehensible Input, no con listas de memoria
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#5C6672] sm:text-lg">
                Adquirimos una lengua cuando comprendemos lo que vemos y
                escuchamos en contexto. En Numita combinamos inmersión visual
                guiada con práctica interactiva.
              </p>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {METHOD_PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <article
                    key={pillar.title}
                    className="flex flex-col rounded-3xl border border-[#EDE6DC] bg-white p-7 shadow-[0_12px_32px_-20px_rgba(30,36,43,0.12)]"
                  >
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl ${pillar.accentBg} ${pillar.accentText}`}
                    >
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="mt-5 text-xs font-bold uppercase tracking-wider text-[#5C6672]">
                      {pillar.badge}
                    </span>
                    <h3 className="mt-2 text-xl font-extrabold tracking-tight text-[#1E242B]">
                      {pillar.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#5C6672]">
                      {pillar.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* 5. Vista previa del Mapa de Unidades */}
        <section
          id="camino"
          className="scroll-mt-20 border-y border-[#EDE6DC] bg-[#F5EFE6]/55 py-16 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F5F0] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#2B8A6E]">
                  Camino de aprendizaje
                </span>
                <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#1E242B] sm:text-4xl">
                  Un recorrido paso a paso hacia la comprensión real
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[#5C6672]">
                  En esta demo ya podés completar la{" "}
                  <strong className="font-semibold text-[#1E242B]">
                    Unidad 1: Mi familia
                  </strong>
                  . Las siguientes unidades muestran cómo escala el método desde
                  señas cotidianas hasta conversaciones naturales.
                </p>
              </div>

              <Link
                href="/auth"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-[#E85D3F] px-5 py-3 text-sm font-bold text-white hover:bg-[#D14B2E] transition-colors"
              >
                Abrir el mapa completo
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {CURRICULUM_UNITS.map((unit) => {
                const isActive = unit.unlocked;
                const videoCount = unit.lessons.filter(
                  (l) => l.type === "video"
                ).length;
                const cameraCount = unit.lessons.filter(
                  (l) => l.type === "camera"
                ).length;

                return (
                  <article
                    key={unit.id}
                    className={`relative flex flex-col justify-between rounded-3xl border p-6 transition-all ${
                      isActive
                        ? "border-[#E85D3F]/40 bg-white shadow-[0_16px_40px_-22px_rgba(232,93,63,0.35)] ring-1 ring-[#E85D3F]/15"
                        : "border-[#EDE6DC] bg-[#FFFBF5]/85"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                            isActive
                              ? "bg-[#FFF0EC] text-[#E85D3F]"
                              : "bg-[#F5EFE6] text-[#5C6672]"
                          }`}
                        >
                          {isActive ? (
                            <>
                              <span className="h-1.5 w-1.5 rounded-full bg-[#E85D3F]" />
                              Activa en la demo
                            </>
                          ) : (
                            <>
                              <Lock className="h-3 w-3" />
                              Próximamente
                            </>
                          )}
                        </span>

                        <span className="text-xs font-bold text-[#5C6672]">
                          0{unit.order}
                        </span>
                      </div>

                      <h3
                        className={`mt-4 text-lg font-extrabold tracking-tight ${
                          isActive ? "text-[#1E242B]" : "text-[#1E242B]/80"
                        }`}
                      >
                        {unit.title}
                      </h3>
                      <p className="mt-1 text-xs font-semibold text-[#5C6672]">
                        {unit.subtitle}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-[#5C6672]">
                        {unit.description}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-[#EDE6DC]">
                      {isActive ? (
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-xs font-medium text-[#2B8A6E]">
                            {videoCount} videos · {cameraCount} prácticas IA
                          </span>
                          <Link
                            href="/auth"
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#E85D3F] hover:text-[#D14B2E] transition-colors"
                          >
                            Empezar
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      ) : (
                        <span className="text-xs font-medium text-[#5C6672]/80">
                          Disponible en próximas etapas del proyecto
                        </span>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* 6. Visión futura — Conectar */}
        <section id="vision" className="scroll-mt-20 py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-[2rem] bg-[#1E242B] p-8 sm:p-12 lg:p-14 text-[#FFFBF5] shadow-[0_24px_60px_-28px_rgba(30,36,43,0.45)]">
              {/* Subtle warm glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-[#E85D3F]/20 blur-3xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-[#2B8A6E]/20 blur-3xl"
              />

              <div className="relative grid gap-10 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-7">
                  <div className="inline-flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4A925]/20 border border-[#F4A925]/35 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#F4A925]">
                      Visión futura · Próxima etapa
                    </span>
                    <span className="text-xs font-medium text-[#FFFBF5]/65">
                      No implementada aún en este MVP
                    </span>
                  </div>

                  <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                    Conectar: practicar LSA con personas reales
                  </h2>

                  <p className="mt-4 text-base leading-relaxed text-[#FFFBF5]/80 sm:text-lg">
                    Aprender una lengua cobra verdadero sentido cuando te
                    encontrás con otros. El próximo gran paso de Numita será{" "}
                    <strong className="font-semibold text-white">
                      Conectar
                    </strong>
                    : un espacio de videollamadas educativas organizadas por
                    nivel y temática para practicar LSA junto a integrantes de
                    la comunidad sorda y personas oyentes en formación.
                  </p>

                  <p className="mt-3 text-sm leading-relaxed text-[#FFFBF5]/70">
                    La tecnología ayuda a dar los primeros pasos, pero la
                    comunicación siempre es humana.
                  </p>
                </div>

                <div className="lg:col-span-5">
                  <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xs space-y-4">
                    <div className="flex items-start gap-3.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E85D3F]/20 text-[#FF8C6B]">
                        <Video className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-white">
                          Salas por nivel y temática
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#FFFBF5]/70">
                          Encuentros breves y cuidados para practicar lo que
                          venís aprendiendo en cada unidad.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2B8A6E]/25 text-[#6AD4B3]">
                        <Users className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-white">
                          Comunidad sorda y oyente
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#FFFBF5]/70">
                          Puentes reales de intercambio respetando la identidad
                          y cultura de la comunidad sorda argentina.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4A925]/20 text-[#F4A925]">
                        <HeartHandshake className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-white">
                          Acompañamiento educativo
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#FFFBF5]/70">
                          Propuestas guiadas para animarte a comunicarte desde
                          los primeros niveles sin presión.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7. CTA final */}
        <section className="pb-16 sm:pb-24">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col items-center rounded-[2rem] border border-[#EDE6DC] bg-white px-6 py-12 text-center sm:px-12 shadow-[0_20px_50px_-28px_rgba(30,36,43,0.12)]">
              <NumitaMascot mood="cheering" size={88} />
              <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-[#1E242B] sm:text-4xl">
                ¿Listo para tu primera seña en LSA?
              </h2>
              <p className="mt-3 max-w-xl text-base leading-relaxed text-[#5C6672]">
                Creá tu cuenta gratis en segundos y recorré la Unidad 1:{" "}
                <strong className="font-semibold text-[#1E242B]">
                  Mi familia
                </strong>
                , con videos reales y práctica guiada con cámara.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row items-center gap-3">
                <Link
                  href="/auth"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#E85D3F] px-7 py-3.5 text-base font-bold text-white shadow-[0_10px_25px_-10px_rgba(232,93,63,0.6)] hover:bg-[#D14B2E] transition-colors"
                >
                  Empezar gratis ahora
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#EDE6DC] bg-[#F5EFE6]/60 py-10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <BrandLogo href="/" size="sm" showTagline />
              <p className="mt-3 text-sm font-semibold text-[#1E242B]">
                No memorices señas, aprendé a comunicarte.
              </p>
            </div>

            <div className="max-w-md text-xs leading-relaxed text-[#5C6672] md:text-right">
              <p>
                Numita nace con profundo respeto por la comunidad sorda
                argentina y por la Lengua de Señas Argentina (LSA) como lengua
                natural con historia, gramática y cultura propias.
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-t border-[#EDE6DC] pt-6 text-xs text-[#5C6672]">
            <span>Numita · MVP educativo de LSA</span>
            <div className="flex items-center gap-5">
              <a href="#metodo" className="hover:text-[#1E242B] transition-colors">
                El método
              </a>
              <a href="#camino" className="hover:text-[#1E242B] transition-colors">
                Camino
              </a>
              <a href="#vision" className="hover:text-[#1E242B] transition-colors">
                Visión
              </a>
              <Link href="/auth" className="font-semibold text-[#E85D3F] hover:text-[#D14B2E]">
                Ingresar
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

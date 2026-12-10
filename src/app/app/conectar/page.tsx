import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  HeartHandshake,
  MessageSquareHeart,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Video,
  EyeOff,
  Flag,
} from "lucide-react";
import { NumitaMascot } from "@/components/NumitaMascot";

const FEATURE_PILLARS = [
  {
    icon: Video,
    color: "#E85D3F",
    bg: "#FFF0EC",
    title: "Videollamadas por nivel",
    description:
      "Emparejamiento inteligente según las unidades que ya completaste, para practicar a tu ritmo y sin presión desde tus primeras señas.",
  },
  {
    icon: Sparkles,
    color: "#D97706",
    bg: "#FEF6E4",
    title: "Temáticas y desafíos rompehielos",
    description:
      "Cada sala propone consignas visuales y tarjetas guía (mi familia, rutinas, historias cotidianas) para romper el hielo y sostener la conversación.",
  },
  {
    icon: HeartHandshake,
    color: "#2B8A6E",
    bg: "#E8F5F0",
    title: "Puente entre comunidad sorda y oyente",
    description:
      "Espacios cuidados de intercambio cultural junto a personas sordas referentes y estudiantes de LSA, poniendo la comunicación real en el centro.",
  },
];

const SAFETY_PILLARS = [
  {
    icon: UserCheck,
    title: "Consentimiento explícito",
    description:
      "Nunca se enciende la cámara sin confirmación previa. Vos elegís cuándo entrar, con quién practicar y cuándo salir.",
  },
  {
    icon: Flag,
    title: "Moderación y reporte en un clic",
    description:
      "Código de conducta claro, herramientas rápidas para reportar o bloquear, y acompañamiento comunitario activo.",
  },
  {
    icon: EyeOff,
    title: "Privacidad desde el diseño",
    description:
      "Videollamadas efímeras sin grabaciones ocultas ni exposición de datos personales innecesarios.",
  },
];

const SAMPLE_ROOMS = [
  {
    level: "Nivel Inicial · Unidad 1",
    title: "Presentaciones y mi familia",
    challenge: "Rompehielos: contá con quién vivís usando MAMÁ, PAPÁ, CASA y FAMILIA.",
    participants: "Salas de 2 a 4 personas",
  },
  {
    level: "Nivel Inicial · Unidad 3",
    title: "Encuentros y rutinas cotidianas",
    challenge: "Desafío visual: describí un momento de tu día sin escribir texto.",
    participants: "Práctica guiada · 10 min",
  },
  {
    level: "Intercambio Cultural",
    title: "Charlas abiertas con comunidad sorda",
    challenge: "Espacio moderado con referentes de LSA para ganar naturalidad y contexto.",
    participants: "Encuentros programados",
  },
];

export default function ConectarPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-10">
      {/* Top back link + Coming Soon pill */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <Link
          href="/app"
          className="inline-flex items-center gap-2 rounded-xl border border-[#EDE4D8] bg-white px-3.5 py-2 text-xs font-bold text-[#5C6672] hover:text-[#1E242B] hover:border-[#D9CBB9] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Volver al mapa</span>
        </Link>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F4A925]/40 bg-[#FEF6E4] px-3.5 py-1.5 text-xs font-extrabold text-[#B45309]">
          <Sparkles className="h-3.5 w-3.5 text-[#F4A925]" />
          Próximamente — Visión futura
        </span>
      </div>

      {/* Hero Card */}
      <section className="relative overflow-hidden rounded-3xl border border-[#2B8A6E]/25 bg-gradient-to-br from-[#E8F5F0] via-[#FFFBF5] to-[#FEF6E4] p-7 sm:p-10 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-8 space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/90 border border-[#2B8A6E]/20 px-3 py-1 text-xs font-extrabold text-[#2B8A6E]">
              <MessageSquareHeart className="h-3.5 w-3.5" />
              <span>Numita Conectar · Próxima etapa</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#1E242B] leading-tight">
              Pasá de aprender señas a{" "}
              <span className="text-[#2B8A6E]">conversar con personas reales</span>
            </h1>

            <p className="text-sm sm:text-base text-[#5C6672] leading-relaxed max-w-2xl">
              En Numita creemos que una lengua cobra vida cuando se comparte.{" "}
              <strong className="text-[#1E242B]">Conectar</strong> será el
              espacio de videollamadas educativas en LSA donde vas a poder
              practicar lo que incorporaste en las unidades junto a otros
              estudiantes y miembros de la comunidad sorda.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Link
                href="/app"
                className="inline-flex items-center gap-2 rounded-2xl bg-[#E85D3F] px-5 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-[#D14B2E] transition-colors"
              >
                <span>Seguir practicando en Unidad 1</span>
              </Link>
              <span className="text-xs font-semibold text-[#5C6672]">
                En diseño · No disponible todavía en esta demo
              </span>
            </div>
          </div>

          <div className="md:col-span-4 flex flex-col items-center justify-center">
            <div className="rounded-3xl bg-white/85 border border-[#EDE4D8] p-5 shadow-sm flex flex-col items-center text-center">
              <NumitaMascot mood="waving" size={108} className="animate-float" />
              <p className="mt-2 text-xs font-extrabold text-[#1E242B]">
                “¡Nos vemos pronto en vivo!”
              </p>
              <p className="text-[11px] text-[#5C6672] mt-0.5">
                Práctica humana + respeto cultural
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E242B]">
            Cómo va a funcionar Conectar
          </h2>
          <p className="text-sm text-[#5C6672] mt-1">
            Diseñado para cerrar el ciclo de aprendizaje: primero comprendés con
            videos, después practicás con IA y finalmente conversás en comunidad.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {FEATURE_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="rounded-3xl border border-[#EDE4D8] bg-white p-6 shadow-xs space-y-3"
              >
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-2xl"
                  style={{ backgroundColor: pillar.bg, color: pillar.color }}
                >
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="text-base font-extrabold text-[#1E242B]">
                  {pillar.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#5C6672] leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Conceptual Room Preview */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E242B]">
              Vista previa de futuras salas
            </h2>
            <p className="text-sm text-[#5C6672] mt-1">
              Ejemplos de encuentros temáticos guiados que estamos proyectando.
            </p>
          </div>
          <span className="rounded-full bg-[#F3F4F6] px-3 py-1 text-[11px] font-bold text-[#6B7280]">
            Maqueta conceptual · Próximamente
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {SAMPLE_ROOMS.map((room) => (
            <div
              key={room.title}
              className="rounded-3xl border border-[#E5E7EB] bg-[#F9FAFB] p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <span className="inline-block rounded-full bg-white border border-[#E5E7EB] px-2.5 py-0.5 text-[11px] font-bold text-[#5C6672]">
                  {room.level}
                </span>
                <h3 className="text-base font-extrabold text-[#1E242B]">
                  {room.title}
                </h3>
                <p className="text-xs text-[#5C6672] leading-relaxed">
                  {room.challenge}
                </p>
              </div>

              <div className="pt-3 border-t border-[#E5E7EB] flex items-center justify-between text-[11px] font-semibold text-[#6B7280]">
                <span>{room.participants}</span>
                <span className="rounded-lg bg-[#E5E7EB] px-2 py-0.5 text-[#6B7280] font-bold">
                  Pronto
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Safety, Moderation & Consent Pillars */}
      <section className="rounded-3xl border border-[#EDE4D8] bg-white p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#E8F5F0] text-[#2B8A6E]">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-[#1E242B]">
              Seguridad, moderación y consentimiento
            </h2>
            <p className="text-sm text-[#5C6672] mt-1">
              El cuidado de las personas es la base para que cualquier
              estudiante o referente sordo se sienta cómodo al practicar.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {SAFETY_PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl bg-[#FFFBF5] border border-[#EDE4D8] p-4 space-y-2"
              >
                <div className="flex items-center gap-2 text-[#2B8A6E]">
                  <Icon className="h-4 w-4" />
                  <h3 className="text-sm font-extrabold text-[#1E242B]">
                    {item.title}
                  </h3>
                </div>
                <p className="text-xs text-[#5C6672] leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-2 rounded-2xl bg-[#E8F5F0]/70 px-4 py-3 text-xs font-semibold text-[#1E5B48]">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2B8A6E]" />
          <span>
            Al completar la Unidad 1 hoy ya estás dando el primer paso para
            sumarte a las futuras salas iniciales de Conectar.
          </span>
        </div>
      </section>
    </div>
  );
}

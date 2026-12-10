export type SignId = "mama" | "papa" | "casa" | "familia";

export interface SignDefinition {
  id: SignId;
  label: string;
  displayLabel: string;
  fileName: string;
  emoji: string;
  contextHint: string;
  visualCue: string;
  color: string;
  bgColor: string;
}

export const SIGNS: Record<SignId, SignDefinition> = {
  mama: {
    id: "mama",
    label: "MAMÁ",
    displayLabel: "Mamá",
    fileName: "mama.mp4",
    emoji: "👩",
    contextHint: "Observá la expresión y el movimiento de la mano en el video.",
    visualCue: "Seña vinculada a la figura materna en contexto familiar.",
    color: "#E85D3F",
    bgColor: "#FFF0EC",
  },
  papa: {
    id: "papa",
    label: "PAPÁ",
    displayLabel: "Papá",
    fileName: "papa.mp4",
    emoji: "👨",
    contextHint: "Fijate en la configuración de la mano y dónde se ubica.",
    visualCue: "Seña vinculada a la figura paterna en contexto familiar.",
    color: "#2B8A6E",
    bgColor: "#E8F5F0",
  },
  casa: {
    id: "casa",
    label: "CASA",
    displayLabel: "Casa",
    fileName: "casa.mp4",
    emoji: "🏠",
    contextHint: "Prestá atención a la forma que dibujan ambas manos en el espacio.",
    visualCue: "Representa el hogar, el lugar donde vivimos y compartimos.",
    color: "#D97706",
    bgColor: "#FEF6E4",
  },
  familia: {
    id: "familia",
    label: "FAMILIA",
    displayLabel: "Familia",
    fileName: "familia.mp4",
    emoji: "👨‍👩‍👧‍👦",
    contextHint: "Observá el recorrido circular o de unión que transmite el concepto.",
    visualCue: "Integra a las personas con las que compartimos vínculo y hogar.",
    color: "#7C3AED",
    bgColor: "#F3E8FF",
  },
};

export const SIGN_LIST: SignDefinition[] = [
  SIGNS.mama,
  SIGNS.papa,
  SIGNS.casa,
  SIGNS.familia,
];

export const STORAGE_BUCKET = "lsa-videos";

export function getSignVideoUrl(signId: SignId): string {
  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const fileName = SIGNS[signId].fileName;
  if (baseUrl && baseUrl.startsWith("http")) {
    return `${baseUrl}/storage/v1/object/public/${STORAGE_BUCKET}/${fileName}`;
  }
  return `/videos/${fileName}`;
}

export type LessonType = "video" | "camera";

export interface LessonNode {
  id: string;
  unitId: string;
  order: number;
  type: LessonType;
  title: string;
  subtitle: string;
  description: string;
  signs: SignId[];
  xpReward: number;
  href: string;
  estimatedMinutes: number;
}

export interface UnitDefinition {
  id: string;
  order: number;
  title: string;
  subtitle: string;
  description: string;
  unlocked: boolean;
  accentColor: string;
  lessons: LessonNode[];
}

export const UNIT_1_LESSONS: LessonNode[] = [
  {
    id: "video-1",
    unitId: "unit-1",
    order: 1,
    type: "video",
    title: "Mi primera seña",
    subtitle: "Comprensión visual · MAMÁ",
    description:
      "Observá la seña en contexto real y empezá a comprender LSA sin memorizar traducciones.",
    signs: ["mama"],
    xpReward: 30,
    href: "/app/leccion/video-1",
    estimatedMinutes: 2,
  },
  {
    id: "video-2",
    unitId: "unit-1",
    order: 2,
    type: "video",
    title: "En casa",
    subtitle: "Comprensión visual · PAPÁ y CASA",
    description:
      "Incorporá PAPÁ y CASA observando diferencias visuales, espaciales y de contexto.",
    signs: ["papa", "casa"],
    xpReward: 40,
    href: "/app/leccion/video-2",
    estimatedMinutes: 3,
  },
  {
    id: "video-3",
    unitId: "unit-1",
    order: 3,
    type: "video",
    title: "Mi familia",
    subtitle: "Integración · MAMÁ, PAPÁ, CASA y FAMILIA",
    description:
      "Relacioná los cuatro conceptos en pequeñas situaciones cotidianas con menos apoyos escritos.",
    signs: ["mama", "papa", "casa", "familia"],
    xpReward: 50,
    href: "/app/leccion/video-3",
    estimatedMinutes: 4,
  },
  {
    id: "camara-1",
    unitId: "unit-1",
    order: 4,
    type: "camera",
    title: "Tu primera seña en cámara",
    subtitle: "Práctica con IA · MAMÁ",
    description:
      "Activá la cámara y practicá la seña de MAMÁ con detección de manos en tiempo real.",
    signs: ["mama"],
    xpReward: 40,
    href: "/app/practica/camara-1",
    estimatedMinutes: 2,
  },
  {
    id: "camara-2",
    unitId: "unit-1",
    order: 5,
    type: "camera",
    title: "Practicá: Papá y Casa",
    subtitle: "Práctica con IA · PAPÁ y CASA",
    description:
      "Diferenciá y practicá PAPÁ y CASA frente a cámara con referencia visual en vivo.",
    signs: ["papa", "casa"],
    xpReward: 50,
    href: "/app/practica/camara-2",
    estimatedMinutes: 3,
  },
  {
    id: "camara-3",
    unitId: "unit-1",
    order: 6,
    type: "camera",
    title: "Desafío: Mi familia",
    subtitle: "Práctica con IA · FAMILIA + repaso",
    description:
      "Completá la unidad practicando FAMILIA y una secuencia corta de las señas aprendidas.",
    signs: ["familia", "mama", "papa", "casa"],
    xpReward: 60,
    href: "/app/practica/camara-3",
    estimatedMinutes: 4,
  },
];

export const CURRICULUM_UNITS: UnitDefinition[] = [
  {
    id: "unit-1",
    order: 1,
    title: "Unidad 1: Mi familia",
    subtitle: "Primeros vínculos y el hogar",
    description:
      "Comprendé tus primeras señas en LSA a través de videos reales y luego practicalas con cámara e IA.",
    unlocked: true,
    accentColor: "#E85D3F",
    lessons: UNIT_1_LESSONS,
  },
  {
    id: "unit-2",
    order: 2,
    title: "Unidad 2: Personas y acciones",
    subtitle: "Quién hace qué en el espacio",
    description:
      "Relaciones entre personas, verbos cotidianos y uso direccional del espacio en LSA.",
    unlocked: false,
    accentColor: "#9CA3AF",
    lessons: [],
  },
  {
    id: "unit-3",
    order: 3,
    title: "Unidad 3: Situaciones cotidianas",
    subtitle: "Saludos, encuentros y rutinas",
    description:
      "Comprendé intercambios breves en contextos de todos los días con menos pistas visuales.",
    unlocked: false,
    accentColor: "#9CA3AF",
    lessons: [],
  },
  {
    id: "unit-4",
    order: 4,
    title: "Unidad 4: Historias simples",
    subtitle: "Secuencias y narrativa visual",
    description:
      "Seguí pequeñas historias narradas en LSA reconociendo expresiones no manuales.",
    unlocked: false,
    accentColor: "#9CA3AF",
    lessons: [],
  },
  {
    id: "unit-5",
    order: 5,
    title: "Unidad 5: Conversaciones",
    subtitle: "Diálogos naturales entre hablantes",
    description:
      "Comprendé conversaciones reales a ritmo natural y preparate para practicar en Conectar.",
    unlocked: false,
    accentColor: "#9CA3AF",
    lessons: [],
  },
  {
    id: "unit-6",
    order: 6,
    title: "Unidad 6: Comprensión avanzada",
    subtitle: "Cultura sorda y fluidez",
    description:
      "Relatos completos, humor visual y matices comunicativos de la comunidad sorda argentina.",
    unlocked: false,
    accentColor: "#9CA3AF",
    lessons: [],
  },
];

export function getLessonById(lessonId: string): LessonNode | undefined {
  return UNIT_1_LESSONS.find((l) => l.id === lessonId);
}

export function getNextLesson(lessonId: string): LessonNode | undefined {
  const idx = UNIT_1_LESSONS.findIndex((l) => l.id === lessonId);
  if (idx === -1 || idx + 1 >= UNIT_1_LESSONS.length) return undefined;
  return UNIT_1_LESSONS[idx + 1];
}

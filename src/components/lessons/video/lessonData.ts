import { SignId } from "@/lib/curriculum";

export interface IllustratedChoiceOption {
  id: string;
  label: string;
  description: string;
  emoji: string;
  isCorrect: boolean;
}

export interface VideoChoiceOption {
  id: string;
  signId: SignId;
  badge: string;
  isCorrect: boolean;
}

export interface InputStep {
  id: string;
  kind: "input";
  kicker: string;
  title: string;
  signId: SignId;
  sceneEmoji: string;
  sceneTitle: string;
  sceneCaption: string;
  observationTip: string;
}

export interface ChoiceStep {
  id: string;
  kind: "choice";
  kicker: string;
  prompt: string;
  signId: SignId;
  options: IllustratedChoiceOption[];
  correctFeedback: string;
  incorrectFeedback: string;
}

export interface VideoChoiceStep {
  id: string;
  kind: "video-choice";
  kicker: string;
  prompt: string;
  sceneEmoji: string;
  sceneTitle: string;
  sceneText: string;
  options: VideoChoiceOption[];
  correctFeedback: string;
  incorrectFeedback: string;
}

export interface SequenceStep {
  id: string;
  kind: "sequence";
  kicker: string;
  prompt: string;
  sequenceSigns: [SignId, SignId];
  options: IllustratedChoiceOption[];
  correctFeedback: string;
  incorrectFeedback: string;
}

export interface MatchStep {
  id: string;
  kind: "match";
  kicker: string;
  prompt: string;
  subtitle: string;
  videoOrder: SignId[];
  conceptOrder: SignId[];
  correctFeedback: string;
}

export type VideoLessonStep =
  | InputStep
  | ChoiceStep
  | VideoChoiceStep
  | SequenceStep
  | MatchStep;

export const VIDEO_LESSON_STEPS: Record<string, VideoLessonStep[]> = {
  "video-1": [
    {
      id: "v1-step-1",
      kind: "input",
      kicker: "Paso de observación",
      title: "Mirá con atención esta seña en contexto",
      signId: "mama",
      sceneEmoji: "🏡👩💛",
      sceneTitle: "Un saludo cálido en casa",
      sceneCaption:
        "Imaginá entrar a tu hogar y ver a tu mamá esperándote con una sonrisa. En LSA, la seña y la expresión facial cuentan la idea juntas.",
      observationTip:
        "Observá la expresión del rostro y el recorrido de la mano. Si querés ver el gesto más despacio, activá 0.75x.",
    },
    {
      id: "v1-step-2",
      kind: "choice",
      kicker: "Comprensión directa",
      prompt: "¿Qué concepto visual representa esta seña?",
      signId: "mama",
      options: [
        {
          id: "opt-mama",
          label: "Mamá",
          description: "La figura materna con la que compartís afecto y cuidado.",
          emoji: "👩",
          isCorrect: true,
        },
        {
          id: "opt-casa",
          label: "Casa",
          description: "El hogar físico donde vivís todos los días.",
          emoji: "🏠",
          isCorrect: false,
        },
        {
          id: "opt-amigo",
          label: "Amigo",
          description: "Alguien cercano con quien salís a charlar.",
          emoji: "🤝",
          isCorrect: false,
        },
      ],
      correctFeedback:
        "¡Muy bien! Reconociste la seña de MAMÁ directamente por su movimiento y expresión, sin necesidad de traducir palabra por palabra.",
      incorrectFeedback:
        "¡Casi! Volvé a mirar el video con calma (probá en 0.75x) y recordá la escena familiar que vimos recién.",
    },
    {
      id: "v1-step-3",
      kind: "video-choice",
      kicker: "Contexto cotidiano",
      prompt: "¿Qué video acompaña mejor esta situación?",
      sceneEmoji: "🚪💐👩",
      sceneTitle: "Escena cotidiana",
      sceneText: "Llegás a tu hogar y saludás a quien te crió.",
      options: [
        {
          id: "vid-a",
          signId: "mama",
          badge: "Video A",
          isCorrect: true,
        },
        {
          id: "vid-b",
          signId: "casa",
          badge: "Video B",
          isCorrect: false,
        },
      ],
      correctFeedback:
        "¡Excelente! Asociaste la situación real con el video de MAMÁ. Ya diste tu primer paso comprendiendo LSA.",
      incorrectFeedback:
        "Mirá de nuevo los dos videos: uno representa el lugar y el otro representa a la persona que te crió. ¡Intentá otra vez!",
    },
  ],

  "video-2": [
    {
      id: "v2-step-1",
      kind: "input",
      kicker: "Nueva seña · Observación",
      title: "Observá cómo se expresa PAPÁ",
      signId: "papa",
      sceneEmoji: "👨☕🏡",
      sceneTitle: "Compartiendo un momento con papá",
      sceneCaption:
        "Notá la diferencia sutil respecto a MAMÁ: en LSA, la ubicación y la forma de la mano construyen el significado visual.",
      observationTip:
        "Fijate en la configuración de la mano y dónde se ubica cerca del rostro.",
    },
    {
      id: "v2-step-2",
      kind: "input",
      kicker: "Nueva seña · Observación",
      title: "Ahora observá el concepto de CASA",
      signId: "casa",
      sceneEmoji: "🏠🌿✨",
      sceneTitle: "El hogar que nos reúne",
      sceneCaption:
        "Muchas señas en LSA dibujan formas reconocibles en el espacio. Mirá cómo ambas manos colaboran para mostrar el hogar.",
      observationTip:
        "Prestá atención a la forma que dibujan las dos manos frente al cuerpo.",
    },
    {
      id: "v2-step-3",
      kind: "choice",
      kicker: "Contraste visual",
      prompt: "Mirá el video sin etiqueta. ¿Cuál de estos conceptos está señalando?",
      signId: "casa",
      options: [
        {
          id: "v2-opt-mama",
          label: "Mamá",
          description: "Figura materna en el hogar.",
          emoji: "👩",
          isCorrect: false,
        },
        {
          id: "v2-opt-papa",
          label: "Papá",
          description: "Figura paterna en el hogar.",
          emoji: "👨",
          isCorrect: false,
        },
        {
          id: "v2-opt-casa",
          label: "Casa",
          description: "El lugar donde vivimos y compartimos.",
          emoji: "🏠",
          isCorrect: true,
        },
      ],
      correctFeedback:
        "¡Perfecto! Diferenciaste CASA observando el gesto espacial con ambas manos, distinto a MAMÁ y PAPÁ.",
      incorrectFeedback:
        "Fijate cómo se mueven las manos en el espacio: ¿está señalando a una persona o dibujando un lugar? Volvé a mirar el video.",
    },
    {
      id: "v2-step-4",
      kind: "video-choice",
      kicker: "Video a video",
      prompt: "Elegí cuál de los dos videos corresponde a PAPÁ",
      sceneEmoji: "🔑👨🏠",
      sceneTitle: "De vuelta en casa",
      sceneText: "Tu papá vuelve al hogar después de un día largo.",
      options: [
        {
          id: "v2-vid-a",
          signId: "casa",
          badge: "Video A",
          isCorrect: false,
        },
        {
          id: "v2-vid-b",
          signId: "papa",
          badge: "Video B",
          isCorrect: true,
        },
      ],
      correctFeedback:
        "¡Genial! Identificaste PAPÁ comparando directamente dos videos reales en LSA.",
      incorrectFeedback:
        "¡Casi! Compará la posición de la mano en ambos videos. Uno muestra el hogar y el otro muestra a PAPÁ.",
    },
  ],

  "video-3": [
    {
      id: "v3-step-1",
      kind: "input",
      kicker: "Integración · Nueva seña",
      title: "Conocé la seña de FAMILIA",
      signId: "familia",
      sceneEmoji: "👨‍👩‍👧‍👦💛🏠",
      sceneTitle: "Todos juntos en un mismo vínculo",
      sceneCaption:
        "Ya comprendés MAMÁ, PAPÁ y CASA. Ahora sumamos la idea grupal que une a las personas que comparten el hogar.",
      observationTip:
        "Observá el recorrido circular o de unión que transmite la sensación de grupo.",
    },
    {
      id: "v3-step-2",
      kind: "choice",
      kicker: "Comprensión con menos pistas",
      prompt: "¿Qué escena representa mejor el significado de este video?",
      signId: "familia",
      options: [
        {
          id: "v3-opt-group",
          label: "Un grupo unido que comparte vínculos",
          description: "Personas queridas reunidas formando un mismo círculo.",
          emoji: "👨‍👩‍👧‍👦",
          isCorrect: true,
        },
        {
          id: "v3-opt-alone",
          label: "Una persona caminando sola",
          description: "Alguien recorriendo la calle por su cuenta.",
          emoji: "🚶",
          isCorrect: false,
        },
        {
          id: "v3-opt-building",
          label: "Un edificio vacío en la ciudad",
          description: "Una construcción grande sin personas adentro.",
          emoji: "🏢",
          isCorrect: false,
        },
      ],
      correctFeedback:
        "¡Excelente lectura visual! Captaste el sentido de unión y pertenencia que transmite la seña de FAMILIA.",
      incorrectFeedback:
        "Volvé a observar el movimiento del video: transmite cercanía y grupo. ¿Cuál de las tres escenas refleja eso?",
    },
    {
      id: "v3-step-3",
      kind: "sequence",
      kicker: "Secuencia comprensible",
      prompt: "Mirá estos dos videos seguidos. ¿Qué idea completa comunican juntos?",
      sequenceSigns: ["mama", "casa"],
      options: [
        {
          id: "v3-seq-1",
          label: "Mamá está en casa",
          description: "Conecta a la figura materna con el hogar.",
          emoji: "👩🏠",
          isCorrect: true,
        },
        {
          id: "v3-seq-2",
          label: "Papá y toda la familia",
          description: "Reúne a papá junto al resto del grupo familiar.",
          emoji: "👨👨‍👩‍👧‍👦",
          isCorrect: false,
        },
        {
          id: "v3-seq-3",
          label: "La familia sale de viaje",
          description: "Todo el grupo se va lejos del hogar.",
          emoji: "👨‍👩‍👧‍👦✈️",
          isCorrect: false,
        },
      ],
      correctFeedback:
        "¡Impecable! En LSA dos conceptos visuales seguidos construyen una idea completa de forma natural, sin depender de traducciones literales.",
      incorrectFeedback:
        "Mirá primero el Video 1 y después el Video 2: combiná los dos conceptos que aparecen en orden.",
    },
    {
      id: "v3-step-4",
      kind: "match",
      kicker: "Desafío integrador",
      prompt: "Emparejá cada video con su concepto",
      subtitle:
        "Tocá un video y luego elegí el concepto que corresponde hasta completar los 4.",
      videoOrder: ["casa", "mama", "familia", "papa"],
      conceptOrder: ["mama", "papa", "casa", "familia"],
      correctFeedback:
        "¡Completaste los 4 conceptos de la Unidad 1! Ya reconocés MAMÁ, PAPÁ, CASA y FAMILIA en video real.",
    },
  ],
};

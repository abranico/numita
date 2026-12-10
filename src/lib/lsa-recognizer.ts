"use client";

import {
  FilesetResolver,
  HandLandmarker,
  type HandLandmarkerResult,
  type NormalizedLandmark,
} from "@mediapipe/tasks-vision";
import type { SignId } from "@/lib/curriculum";

export const MEDIAPIPE_WASM_URL =
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm";

export const HAND_LANDMARKER_MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

export const CALIBRATION_STORAGE_KEY = "numita_lsa_samples_v1";

export const ALL_SIGN_IDS: SignId[] = ["mama", "papa", "casa", "familia"];

export const MAX_SAMPLES_PER_SIGN = 25;

export const HOLD_CONFIDENCE_THRESHOLD = 0.65;
export const HOLD_DURATION_MS = 1200;

export const SIGN_POSTURE_TIPS: Record<SignId, string> = {
  mama: "Usá 1 mano elevada cerca de la mejilla o el rostro, con los dedos suavemente abiertos o en arco.",
  papa: "Usá 1 mano cerca del rostro con los dedos más cerrados o en pinza, diferenciando la configuración respecto a MAMÁ.",
  casa: "Usá 2 manos elevadas enfrentadas juntando las puntas de los dedos en ángulo para dibujar un techo.",
  familia:
    "Usá 2 manos frente al pecho o zona media interactuando en arco o círculo, mostrando unión.",
};

export type CalibrationStore = Record<SignId, number[][]>;

export interface RecognitionResult {
  handsDetected: number;
  predictedSign: SignId | null;
  confidence: number;
  scores: Record<SignId, number>;
  mode: "calibrated-knn" | "hybrid" | "base-prototype";
  featureVector: number[] | null;
  liveHint: string;
}

export const HAND_CONNECTIONS: ReadonlyArray<readonly [number, number]> = [
  // Thumb
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  // Index
  [0, 5],
  [5, 6],
  [6, 7],
  [7, 8],
  // Middle
  [5, 9],
  [9, 10],
  [10, 11],
  [11, 12],
  // Ring
  [9, 13],
  [13, 14],
  [14, 15],
  [15, 16],
  // Pinky & palm base
  [13, 17],
  [0, 17],
  [17, 18],
  [18, 19],
  [19, 20],
];

let handLandmarkerPromise: Promise<HandLandmarker> | null = null;
let handLandmarkerInstance: HandLandmarker | null = null;

/**
 * Loads and caches the real MediaPipe HandLandmarker (2 hands, VIDEO mode).
 * Tries GPU delegate first and gracefully falls back to CPU delegate if needed.
 */
export async function getHandLandmarker(): Promise<HandLandmarker> {
  if (handLandmarkerInstance) {
    return handLandmarkerInstance;
  }
  if (handLandmarkerPromise) {
    return handLandmarkerPromise;
  }

  handLandmarkerPromise = (async () => {
    const vision = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_URL);
    try {
      const landmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: HAND_LANDMARKER_MODEL_URL,
          delegate: "GPU",
        },
        runningMode: "VIDEO",
        numHands: 2,
        minHandDetectionConfidence: 0.5,
        minHandPresenceConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });
      handLandmarkerInstance = landmarker;
      return landmarker;
    } catch {
      const landmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: HAND_LANDMARKER_MODEL_URL,
          delegate: "CPU",
        },
        runningMode: "VIDEO",
        numHands: 2,
        minHandDetectionConfidence: 0.5,
        minHandPresenceConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });
      handLandmarkerInstance = landmarker;
      return landmarker;
    }
  })();

  try {
    return await handLandmarkerPromise;
  } catch (err) {
    handLandmarkerPromise = null;
    throw err;
  }
}

export function createEmptyCalibrationStore(): CalibrationStore {
  return {
    mama: [],
    papa: [],
    casa: [],
    familia: [],
  };
}

export function loadCalibratedSamples(): CalibrationStore {
  if (typeof window === "undefined") return createEmptyCalibrationStore();
  try {
    const raw = window.localStorage.getItem(CALIBRATION_STORAGE_KEY);
    if (!raw) return createEmptyCalibrationStore();
    const parsed = JSON.parse(raw) as Partial<CalibrationStore>;
    const store = createEmptyCalibrationStore();
    for (const id of ALL_SIGN_IDS) {
      const list = parsed[id];
      if (Array.isArray(list)) {
        store[id] = list
          .filter(
            (vec): vec is number[] =>
              Array.isArray(vec) &&
              vec.length > 0 &&
              vec.every((n) => typeof n === "number" && Number.isFinite(n))
          )
          .slice(-MAX_SAMPLES_PER_SIGN);
      }
    }
    return store;
  } catch {
    return createEmptyCalibrationStore();
  }
}

export function saveCalibratedSamples(store: CalibrationStore): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CALIBRATION_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore quota errors
  }
}

export function addCalibratedSamples(
  store: CalibrationStore,
  signId: SignId,
  vectors: number[][]
): CalibrationStore {
  const valid = vectors.filter(
    (v) => v.length > 0 && v.every((n) => Number.isFinite(n))
  );
  const next: CalibrationStore = {
    ...store,
    [signId]: [...store[signId], ...valid].slice(-MAX_SAMPLES_PER_SIGN),
  };
  saveCalibratedSamples(next);
  return next;
}

export function clearCalibratedSamples(
  store: CalibrationStore,
  signId?: SignId
): CalibrationStore {
  const next = signId
    ? { ...store, [signId]: [] }
    : createEmptyCalibrationStore();
  saveCalibratedSamples(next);
  return next;
}

export function getSampleCounts(
  store: CalibrationStore
): Record<SignId, number> {
  return {
    mama: store.mama.length,
    papa: store.papa.length,
    casa: store.casa.length,
    familia: store.familia.length,
  };
}

function dist3D(a: NormalizedLandmark, b: NormalizedLandmark): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const dz = (a.z ?? 0) - (b.z ?? 0);
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

function dist2D(a: NormalizedLandmark, b: NormalizedLandmark): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

interface HandMetrics {
  normalizedCoords: number[]; // 63 values (21 * 3)
  wristX: number;
  wristY: number;
  openness: number; // 0..1 average extension of index, middle, ring, pinky
  thumbIndexPinch: number; // normalized distance between thumb tip (4) and index tip (8)
  indexTipRelY: number; // negative = pointing upward
  scale: number;
}

function analyzeSingleHand(landmarks: NormalizedLandmark[]): HandMetrics {
  const wrist = landmarks[0];
  const middleMcp = landmarks[9];
  const scale = Math.max(dist3D(wrist, middleMcp), 0.02);

  const normalizedCoords: number[] = [];
  for (let i = 0; i < 21; i++) {
    const lm = landmarks[i] ?? wrist;
    normalizedCoords.push(
      (lm.x - wrist.x) / scale,
      (lm.y - wrist.y) / scale,
      ((lm.z ?? 0) - (wrist.z ?? 0)) / scale
    );
  }

  // Finger extension ratios: tip-to-wrist divided by mcp-to-wrist
  const fingerPairs: Array<[number, number]> = [
    [8, 5], // index
    [12, 9], // middle
    [16, 13], // ring
    [20, 17], // pinky
  ];
  let extensionSum = 0;
  for (const [tipIdx, mcpIdx] of fingerPairs) {
    const tipDist = dist2D(landmarks[tipIdx], wrist);
    const mcpDist = Math.max(dist2D(landmarks[mcpIdx], wrist), 0.015);
    const ratio = tipDist / mcpDist;
    // ratio ~1.0 when curled, ~1.8-2.1 when fully extended
    const clamped = Math.max(0, Math.min(1, (ratio - 1.05) / 0.85));
    extensionSum += clamped;
  }
  const openness = extensionSum / fingerPairs.length;

  const thumbIndexPinch = dist2D(landmarks[4], landmarks[8]) / scale;
  const indexTipRelY = (landmarks[8].y - wrist.y) / scale;

  return {
    normalizedCoords,
    wristX: wrist.x,
    wristY: wrist.y,
    openness,
    thumbIndexPinch,
    indexTipRelY,
    scale,
  };
}

/**
 * Extracts a translation- and scale-invariant 140-D feature vector from
 * 1 or 2 MediaPipe hands, including inter-hand and vertical-zone features.
 */
export function extractFeatureVector(
  landmarksList: NormalizedLandmark[][]
): number[] | null {
  if (!landmarksList || landmarksList.length === 0) {
    return null;
  }

  // Sort hands deterministically by wrist.x (left to right in camera space)
  const sorted = [...landmarksList]
    .filter((hand) => hand.length >= 21)
    .sort((a, b) => a[0].x - b[0].x)
    .slice(0, 2);

  if (sorted.length === 0) {
    return null;
  }

  const h1 = analyzeSingleHand(sorted[0]);
  const hasTwoHands = sorted.length === 2;
  const h2 = hasTwoHands ? analyzeSingleHand(sorted[1]) : null;

  const h2Coords = h2 ? h2.normalizedCoords : new Array<number>(63).fill(0);

  let interTipDist = 0;
  let interWristDist = 0;
  let verticalAlignDiff = 0;

  if (hasTwoHands && h2) {
    interTipDist = dist2D(sorted[0][8], sorted[1][8]);
    interWristDist = dist2D(sorted[0][0], sorted[1][0]);
    verticalAlignDiff = Math.abs(h1.wristY - h2.wristY);
  }

  // Weighted global features (14 dims) appended to 63 + 63 hand coords = 140 dims
  const globalFeatures: number[] = [
    hasTwoHands ? 2.4 : 0.0, // strong separator between 1-hand and 2-hand signs
    h1.wristY * 1.5,
    h1.wristX * 0.8,
    h2 ? h2.wristY * 1.5 : 0,
    h2 ? h2.wristX * 0.8 : 0,
    interTipDist * 2.0,
    interWristDist * 1.5,
    verticalAlignDiff * 1.2,
    h1.openness * 1.8,
    h2 ? h2.openness * 1.8 : 0,
    Math.min(h1.thumbIndexPinch, 2.5) * 1.0,
    h2 ? Math.min(h2.thumbIndexPinch, 2.5) * 1.0 : 0,
    Math.max(-2.5, Math.min(2.5, h1.indexTipRelY)) * 0.9,
    h2 ? Math.max(-2.5, Math.min(2.5, h2.indexTipRelY)) * 0.9 : 0,
  ];

  const rawVector = [...h1.normalizedCoords, ...h2Coords, ...globalFeatures];

  // L2 normalize so cosine similarity is a simple dot product
  let normSq = 0;
  for (let i = 0; i < rawVector.length; i++) {
    normSq += rawVector[i] * rawVector[i];
  }
  const norm = Math.sqrt(normSq);
  if (norm < 1e-6) return null;

  return rawVector.map((v) => v / norm);
}

function dotCosine(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  let sum = 0;
  for (let i = 0; i < len; i++) {
    sum += a[i] * b[i];
  }
  return Math.max(-1, Math.min(1, sum));
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

/**
 * Real geometric/kinematic prototype scorer over live 3D MediaPipe hand landmarks.
 * Works immediately without calibration and responds strictly to actual hand geometry.
 */
function scoreBasePrototypes(
  landmarksList: NormalizedLandmark[][]
): { scores: Record<SignId, number>; hint: string } {
  const validHands = landmarksList
    .filter((h) => h.length >= 21)
    .sort((a, b) => a[0].x - b[0].x)
    .slice(0, 2);

  if (validHands.length === 0) {
    return {
      scores: { mama: 0, papa: 0, casa: 0, familia: 0 },
      hint: "Mostrá tus manos dentro del encuadre de la cámara.",
    };
  }

  if (validHands.length === 1) {
    const h = analyzeSingleHand(validHands[0]);
    // Face / upper-chest elevation: wristY < 0.72 is comfortably raised in front of camera
    const heightScore = clamp01((0.88 - h.wristY) / 0.42);
    // Upright hand (index tip above wrist)
    const uprightScore = clamp01((-h.indexTipRelY + 0.4) / 1.4);

    // MAMÁ: 1 hand raised, fingers relatively open/relaxed (openness > 0.48)
    const openMatch = clamp01((h.openness - 0.35) / 0.48);
    const mamaScore = clamp01(
      0.22 + 0.34 * heightScore + 0.32 * openMatch + 0.12 * uprightScore
    );

    // PAPÁ: 1 hand raised, fingers more curved/closed or pinched (openness < 0.55 or pinch small)
    const closedMatch = clamp01((0.68 - h.openness) / 0.52);
    const pinchMatch = clamp01((0.95 - h.thumbIndexPinch) / 0.65);
    const papaShape = Math.max(closedMatch, pinchMatch * 0.9);
    const papaScore = clamp01(
      0.2 + 0.34 * heightScore + 0.36 * papaShape + 0.1 * uprightScore
    );

    // 2-hand signs get low score when only 1 hand is visible
    const casaScore = 0.08;
    const familiaScore = 0.08;

    const hint =
      heightScore < 0.45
        ? "Subí un poco más la mano hacia la zona del rostro."
        : h.openness > 0.52
          ? "1 mano abierta detectada en zona superior."
          : "1 mano cerrada/en pinza detectada en zona superior.";

    return {
      scores: {
        mama: Number(mamaScore.toFixed(3)),
        papa: Number(papaScore.toFixed(3)),
        casa: casaScore,
        familia: familiaScore,
      },
      hint,
    };
  }

  // 2 hands detected -> CASA vs FAMILIA
  const h1 = analyzeSingleHand(validHands[0]);
  const h2 = analyzeSingleHand(validHands[1]);

  const tipDist = dist2D(validHands[0][8], validHands[1][8]);
  const middleTipDist = dist2D(validHands[0][12], validHands[1][12]);
  const wristDist = dist2D(validHands[0][0], validHands[1][0]);
  const avgWristY = (h1.wristY + h2.wristY) / 2;
  const avgOpenness = (h1.openness + h2.openness) / 2;
  const avgPinch = (h1.thumbIndexPinch + h2.thumbIndexPinch) / 2;

  // Roof geometry for CASA:
  // fingertips closer together than wrists (forming a triangle / gable roof), hands open/flat, elevated
  const fingertipsClose = clamp01((0.28 - Math.min(tipDist, middleTipDist)) / 0.22);
  const roofTriangle = clamp01((wristDist - tipDist + 0.04) / 0.18);
  const handsElevated = clamp01((0.86 - avgWristY) / 0.38);
  const flatHands = clamp01((avgOpenness - 0.35) / 0.45);

  const casaScore = clamp01(
    0.18 +
      0.34 * fingertipsClose +
      0.24 * roofTriangle +
      0.14 * flatHands +
      0.1 * handsElevated
  );

  // Arc / interaction geometry for FAMILIA:
  // 2 hands interacting at medium distance, slightly curved/pinched or wrists close in an arc
  const arcSpan = clamp01(1 - Math.abs(tipDist - 0.26) / 0.26);
  const curvedOrPinched = clamp01(
    Math.max((0.75 - avgOpenness) / 0.55, (1.05 - avgPinch) / 0.7)
  );
  const symmetricHeight = clamp01(1 - Math.abs(h1.wristY - h2.wristY) / 0.25);
  const notRoofTipTouch = clamp01((tipDist - 0.09) / 0.16);

  const familiaScore = clamp01(
    0.18 +
      0.28 * arcSpan +
      0.26 * curvedOrPinched +
      0.16 * symmetricHeight +
      0.12 * notRoofTipTouch
  );

  const hint =
    casaScore >= familiaScore
      ? "2 manos en ángulo de techo detectadas."
      : "2 manos en interacción/arco detectadas.";

  return {
    scores: {
      mama: 0.08,
      papa: 0.08,
      casa: Number(casaScore.toFixed(3)),
      familia: Number(familiaScore.toFixed(3)),
    },
    hint,
  };
}

/**
 * Classifies live MediaPipe HandLandmarkerResult into {mama, papa, casa, familia}.
 * Uses real client-side k-NN cosine similarity when calibrated samples exist,
 * seamlessly combining with real 3D landmark prototypes for uncalibrated signs.
 */
export function classifyHandLandmarks(
  result: HandLandmarkerResult,
  calibrationStore: CalibrationStore
): RecognitionResult {
  const landmarksList = result.landmarks ?? [];
  const handsDetected = landmarksList.length;

  if (handsDetected === 0) {
    return {
      handsDetected: 0,
      predictedSign: null,
      confidence: 0,
      scores: { mama: 0, papa: 0, casa: 0, familia: 0 },
      mode: "base-prototype",
      featureVector: null,
      liveHint: "Colocá tus manos frente a la cámara para comenzar.",
    };
  }

  const featureVector = extractFeatureVector(landmarksList);
  const base = scoreBasePrototypes(landmarksList);

  if (!featureVector) {
    return {
      handsDetected,
      predictedSign: null,
      confidence: 0,
      scores: base.scores,
      mode: "base-prototype",
      featureVector: null,
      liveHint: base.hint,
    };
  }

  const calibratedSigns = ALL_SIGN_IDS.filter(
    (id) => calibrationStore[id].length >= 3
  );

  if (calibratedSigns.length === 0) {
    // Pure base prototype mode
    let bestSign: SignId = "mama";
    let bestScore = -1;
    for (const id of ALL_SIGN_IDS) {
      if (base.scores[id] > bestScore) {
        bestScore = base.scores[id];
        bestSign = id;
      }
    }
    return {
      handsDetected,
      predictedSign: bestScore >= 0.35 ? bestSign : null,
      confidence: clamp01(bestScore),
      scores: base.scores,
      mode: "base-prototype",
      featureVector,
      liveHint: base.hint,
    };
  }

  // Real k-NN cosine similarity (k = 5) over calibrated samples
  const K = 5;
  const knnRaw: Partial<Record<SignId, number>> = {};

  for (const id of calibratedSigns) {
    const samples = calibrationStore[id];
    const sims = samples
      .map((sample) => dotCosine(featureVector, sample))
      .sort((a, b) => b - a);
    const topK = sims.slice(0, Math.min(K, sims.length));
    const avgTopK = topK.reduce((acc, s) => acc + s, 0) / topK.length;
    knnRaw[id] = avgTopK;
  }

  const scores: Record<SignId, number> = { ...base.scores };

  if (calibratedSigns.length >= 2) {
    // Full calibrated k-NN mode: map cosine similarity + relative margin into [0, 1]
    const entries = calibratedSigns.map((id) => ({
      id,
      sim: knnRaw[id] ?? 0,
    }));
    const maxSim = Math.max(...entries.map((e) => e.sim));

    // Softmax with temperature over calibrated classes, gated by absolute cosine similarity
    const temp = 0.08;
    const expVals = entries.map((e) => Math.exp((e.sim - maxSim) / temp));
    const expSum = expVals.reduce((a, b) => a + b, 0);

    for (let i = 0; i < entries.length; i++) {
      const { id, sim } = entries[i];
      const relProb = expVals[i] / expSum;
      // Gate by absolute cosine similarity so unrelated poses stay low
      const absGate = clamp01((sim - 0.58) / 0.32);
      scores[id] = Number(clamp01(relProb * (0.3 + 0.7 * absGate)).toFixed(3));
    }

    // For any uncalibrated signs, scale down slightly if a calibrated sign matches strongly
    const bestCalibrated = Math.max(
      ...calibratedSigns.map((id) => scores[id])
    );
    for (const id of ALL_SIGN_IDS) {
      if (!calibratedSigns.includes(id)) {
        scores[id] = Number(
          clamp01(base.scores[id] * (1 - bestCalibrated * 0.55)).toFixed(3)
        );
      }
    }
  } else {
    // Only 1 sign calibrated: blend its k-NN similarity directly
    const onlyId = calibratedSigns[0];
    const sim = knnRaw[onlyId] ?? 0;
    const mapped = clamp01((sim - 0.62) / 0.3);
    scores[onlyId] = Number(mapped.toFixed(3));
  }

  let bestSign: SignId = "mama";
  let bestScore = -1;
  for (const id of ALL_SIGN_IDS) {
    if (scores[id] > bestScore) {
      bestScore = scores[id];
      bestSign = id;
    }
  }

  return {
    handsDetected,
    predictedSign: bestScore >= 0.3 ? bestSign : null,
    confidence: clamp01(bestScore),
    scores,
    mode: calibratedSigns.length >= 2 ? "calibrated-knn" : "hybrid",
    featureVector,
    liveHint:
      calibratedSigns.length >= 2
        ? "Clasificador k-NN calibrado activo con tus señas."
        : base.hint,
  };
}

/**
 * Draws MediaPipe 21-point hand skeletons in real time onto the overlay canvas.
 */
export function drawHandLandmarks(
  ctx: CanvasRenderingContext2D,
  landmarksList: NormalizedLandmark[][],
  width: number,
  height: number,
  isMatchingTarget: boolean
): void {
  ctx.clearRect(0, 0, width, height);
  if (!landmarksList || landmarksList.length === 0) return;

  const lineColor = isMatchingTarget ? "#2B8A6E" : "#E85D3F";
  const jointColor = isMatchingTarget ? "#34D399" : "#F4A925";
  const tipColor = isMatchingTarget ? "#10B981" : "#FFFFFF";

  const fingerTips = new Set([4, 8, 12, 16, 20]);

  for (const landmarks of landmarksList) {
    // Draw connections
    ctx.save();
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.shadowColor = "rgba(0, 0, 0, 0.35)";
    ctx.shadowBlur = 4;

    for (const [startIdx, endIdx] of HAND_CONNECTIONS) {
      const a = landmarks[startIdx];
      const b = landmarks[endIdx];
      if (!a || !b) continue;
      ctx.beginPath();
      ctx.moveTo(a.x * width, a.y * height);
      ctx.lineTo(b.x * width, b.y * height);
      ctx.stroke();
    }

    // Draw joints
    for (let i = 0; i < landmarks.length; i++) {
      const lm = landmarks[i];
      const x = lm.x * width;
      const y = lm.y * height;
      const isTip = fingerTips.has(i);

      ctx.beginPath();
      ctx.arc(x, y, isTip ? 5.5 : 3.8, 0, Math.PI * 2);
      ctx.fillStyle = isTip ? tipColor : jointColor;
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = "#1E242B";
      ctx.stroke();
    }
    ctx.restore();
  }
}

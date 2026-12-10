"use client";

import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { UNIT_1_LESSONS } from "@/lib/curriculum";

export interface UserProgressState {
  userId: string | null;
  displayName: string;
  email: string | null;
  isAnonymous: boolean;
  totalXp: number;
  streakDays: number;
  completedLessonIds: string[];
}

const LOCAL_FALLBACK_KEY = "numita_progress_fallback_v1";

function readLocalFallback(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_FALLBACK_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function writeLocalFallback(ids: string[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCAL_FALLBACK_KEY, JSON.stringify(ids));
  } catch {
    // ignore storage quota errors
  }
}

export async function fetchUserProgress(): Promise<UserProgressState> {
  if (!isSupabaseConfigured()) {
    const localIds = readLocalFallback();
    const xp = UNIT_1_LESSONS.filter((l) => localIds.includes(l.id)).reduce(
      (sum, l) => sum + l.xpReward,
      0
    );
    return {
      userId: null,
      displayName: "Invitado",
      email: null,
      isAnonymous: true,
      totalXp: xp,
      streakDays: 1,
      completedLessonIds: localIds,
    };
  }

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      userId: null,
      displayName: "Visitante",
      email: null,
      isAnonymous: true,
      totalXp: 0,
      streakDays: 1,
      completedLessonIds: [],
    };
  }

  const [{ data: profile }, { data: progressRows }] = await Promise.all([
    supabase
      .from("profiles")
      .select("display_name, total_xp, streak_days")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("lesson_progress")
      .select("lesson_id, xp_earned, completed")
      .eq("user_id", user.id)
      .eq("completed", true),
  ]);

  const completedLessonIds = (progressRows || []).map((r) => r.lesson_id);
  const computedXp = (progressRows || []).reduce(
    (sum, r) => sum + (r.xp_earned || 0),
    0
  );

  const displayName =
    profile?.display_name ||
    (user.is_anonymous
      ? "Explorador LSA"
      : user.email?.split("@")[0] || "Estudiante");

  return {
    userId: user.id,
    displayName,
    email: user.email ?? null,
    isAnonymous: Boolean(user.is_anonymous),
    totalXp: Math.max(profile?.total_xp ?? 0, computedXp),
    streakDays: profile?.streak_days ?? 1,
    completedLessonIds,
  };
}

export async function completeLessonInDb(
  lessonId: string,
  xpReward: number,
  score = 100
): Promise<{ savedToDb: boolean }> {
  const localIds = readLocalFallback();
  if (!localIds.includes(lessonId)) {
    writeLocalFallback([...localIds, lessonId]);
  }

  if (!isSupabaseConfigured()) {
    return { savedToDb: false };
  }

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { savedToDb: false };
  }

  // Upsert lesson completion
  const { error: progressError } = await supabase
    .from("lesson_progress")
    .upsert(
      {
        user_id: user.id,
        lesson_id: lessonId,
        completed: true,
        xp_earned: xpReward,
        score,
        completed_at: new Date().toISOString(),
      },
      { onConflict: "user_id,lesson_id" }
    );

  if (progressError) {
    console.error("Error saving lesson_progress:", progressError);
    return { savedToDb: false };
  }

  // Recompute total XP from completed lessons
  const { data: allRows } = await supabase
    .from("lesson_progress")
    .select("xp_earned")
    .eq("user_id", user.id)
    .eq("completed", true);

  const totalXp = (allRows || []).reduce(
    (sum, r) => sum + (r.xp_earned || 0),
    0
  );

  await supabase.from("profiles").upsert(
    {
      id: user.id,
      display_name: user.is_anonymous
        ? "Explorador LSA"
        : user.email?.split("@")[0] || "Estudiante LSA",
      total_xp: totalXp,
      streak_days: 1,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );

  return { savedToDb: true };
}

export type LessonNodeStatus = "completed" | "available" | "locked";

export function getLessonStatus(
  lessonId: string,
  completedIds: string[]
): LessonNodeStatus {
  if (completedIds.includes(lessonId)) return "completed";
  const idx = UNIT_1_LESSONS.findIndex((l) => l.id === lessonId);
  if (idx <= 0) return "available";
  const prevLesson = UNIT_1_LESSONS[idx - 1];
  if (completedIds.includes(prevLesson.id)) return "available";
  return "locked";
}

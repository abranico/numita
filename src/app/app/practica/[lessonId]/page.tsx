import React from "react";
import { CameraLessonClient } from "@/components/lessons/camera/CameraLessonClient";

interface CameraLessonPageProps {
  params: Promise<{ lessonId: string }>;
}

export default async function CameraLessonPage({
  params,
}: CameraLessonPageProps) {
  const { lessonId } = await params;
  return <CameraLessonClient lessonId={lessonId} />;
}

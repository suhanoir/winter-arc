"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getDateForDay } from "@/lib/arc-engine";
import { weeklyReviewSchema } from "@/lib/validations";
import { revalidatePath } from "next/cache";

export async function saveWeeklyReviewAction(data: {
  weekNumber: number;
  whatWentWell: string;
  whatWentWrong: string;
  improvements: string;
}) {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");

  const result = weeklyReviewSchema.safeParse(data);
  if (!result.success) {
    throw new Error(result.error.errors[0]?.message || "Invalid review data");
  }

  const arc = await prisma.arc.findFirst({
    where: { userId: session.userId, status: "ACTIVE" },
    include: {
      dailyTasks: true,
    },
  });

  if (!arc) throw new Error("No active Arc found");

  const startDay = (result.data.weekNumber - 1) * 7 + 1;
  const endDay = Math.min(result.data.weekNumber * 7, 120);

  const startDate = getDateForDay(arc.startDate, startDay);
  const endDate = getDateForDay(arc.startDate, endDay);

  // Calculate completed and missed tasks for this specific 7-day window
  const weekDailyTasks = arc.dailyTasks.filter(
    (t) => t.dayNumber >= startDay && t.dayNumber <= endDay
  );

  const tasksCompletedCount = weekDailyTasks.filter((t) => t.isCompleted || t.isMinCompleted).length;
  const tasksMissedCount = weekDailyTasks.filter((t) => !t.isCompleted && !t.isMinCompleted).length;

  const review = await prisma.weeklyReview.upsert({
    where: {
      arcId_weekNumber: {
        arcId: arc.id,
        weekNumber: result.data.weekNumber,
      },
    },
    update: {
      whatWentWell: result.data.whatWentWell.trim(),
      whatWentWrong: result.data.whatWentWrong.trim(),
      improvements: result.data.improvements.trim(),
      tasksCompletedCount,
      tasksMissedCount,
    },
    create: {
      arcId: arc.id,
      weekNumber: result.data.weekNumber,
      startDate,
      endDate,
      tasksCompletedCount,
      tasksMissedCount,
      whatWentWell: result.data.whatWentWell.trim(),
      whatWentWrong: result.data.whatWentWrong.trim(),
      improvements: result.data.improvements.trim(),
    },
  });

  revalidatePath("/review");
  revalidatePath("/progress");
  return { success: true, review };
}


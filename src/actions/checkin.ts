"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getDateForDay } from "@/lib/arc-engine";
import { checkInSchema } from "@/lib/validations";
import { revalidatePath } from "next/cache";

export async function saveDailyCheckInAction(data: {
  dayNumber: number;
  mood: number;
  energy: number;
  focus: number;
  stress: number;
  notes?: string | null;
}) {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");

  const result = checkInSchema.safeParse(data);
  if (!result.success) {
    throw new Error(result.error.errors[0]?.message || "Invalid check-in data");
  }

  const arc = await prisma.arc.findFirst({
    where: { userId: session.userId, status: "ACTIVE" },
  });

  if (!arc) throw new Error("No active Arc found");

  const date = getDateForDay(arc.startDate, result.data.dayNumber);

  const checkIn = await prisma.dailyCheckIn.upsert({
    where: {
      arcId_dayNumber: {
        arcId: arc.id,
        dayNumber: result.data.dayNumber,
      },
    },
    update: {
      mood: result.data.mood,
      energy: result.data.energy,
      focus: result.data.focus,
      stress: result.data.stress,
      notes: result.data.notes || null,
    },
    create: {
      userId: session.userId,
      arcId: arc.id,
      dayNumber: result.data.dayNumber,
      date,
      mood: result.data.mood,
      energy: result.data.energy,
      focus: result.data.focus,
      stress: result.data.stress,
      notes: result.data.notes || null,
    },
  });

  revalidatePath("/dashboard");
  revalidatePath("/today");
  revalidatePath(`/day/${result.data.dayNumber}`);
  revalidatePath("/progress");

  return { success: true, checkIn };
}


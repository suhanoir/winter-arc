"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { goalSchema } from "@/lib/validations";
import { revalidatePath } from "next/cache";

export async function createGoalAction(data: {
  title: string;
  description?: string;
  category: string;
  targetValue?: number | null;
  currentValue?: number;
  unit?: string | null;
}) {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");

  const result = goalSchema.safeParse(data);
  if (!result.success) {
    throw new Error(result.error.errors[0]?.message || "Invalid goal data");
  }

  const arc = await prisma.arc.findFirst({
    where: { userId: session.userId, status: "ACTIVE" },
  });

  if (!arc) throw new Error("No active Arc found");

  const newGoal = await prisma.goal.create({
    data: {
      arcId: arc.id,
      title: result.data.title.trim(),
      description: result.data.description?.trim() || null,
      category: result.data.category,
      targetValue: result.data.targetValue ? Number(result.data.targetValue) : null,
      currentValue: Number(result.data.currentValue || 0),
      unit: result.data.unit?.trim() || null,
      isCompleted:
        result.data.targetValue && result.data.targetValue > 0
          ? Number(result.data.currentValue || 0) >= result.data.targetValue
          : false,
    },
  });

  revalidatePath("/dashboard");
  revalidatePath("/goals");
  return { success: true, goal: newGoal };
}

export async function updateGoalAction(
  goalId: string,
  data: {
    title: string;
    description?: string;
    category: string;
    targetValue?: number | null;
    currentValue?: number;
    unit?: string | null;
  }
) {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");

  const goal = await prisma.goal.findUnique({
    where: { id: goalId },
    include: { arc: true },
  });

  if (!goal || goal.arc.userId !== session.userId) {
    throw new Error("Goal not found or unauthorized");
  }

  const target = data.targetValue !== undefined ? (data.targetValue ? Number(data.targetValue) : null) : goal.targetValue;
  const current = data.currentValue !== undefined ? Number(data.currentValue) : goal.currentValue;
  const isCompleted = target && target > 0 ? current >= target : goal.isCompleted;

  const updatedGoal = await prisma.goal.update({
    where: { id: goalId },
    data: {
      title: data.title.trim(),
      description: data.description?.trim() || null,
      category: data.category,
      targetValue: target,
      currentValue: current,
      unit: data.unit?.trim() || null,
      isCompleted,
    },
  });

  revalidatePath("/dashboard");
  revalidatePath("/goals");
  return { success: true, goal: updatedGoal };
}

export async function updateGoalProgressAction(
  goalId: string,
  currentValue: number,
  isCompletedManual?: boolean
) {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");

  const goal = await prisma.goal.findUnique({
    where: { id: goalId },
    include: { arc: true },
  });

  if (!goal || goal.arc.userId !== session.userId) {
    throw new Error("Goal not found or unauthorized");
  }

  const isCompleted =
    isCompletedManual !== undefined
      ? isCompletedManual
      : goal.targetValue && goal.targetValue > 0
      ? currentValue >= goal.targetValue
      : goal.isCompleted;

  const updated = await prisma.goal.update({
    where: { id: goalId },
    data: {
      currentValue,
      isCompleted,
    },
  });

  revalidatePath("/dashboard");
  revalidatePath("/goals");
  return { success: true, goal: updated };
}

export async function deleteGoalAction(goalId: string) {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");

  const goal = await prisma.goal.findUnique({
    where: { id: goalId },
    include: { arc: true },
  });

  if (!goal || goal.arc.userId !== session.userId) {
    throw new Error("Goal not found or unauthorized");
  }

  await prisma.goal.delete({
    where: { id: goalId },
  });

  revalidatePath("/dashboard");
  revalidatePath("/goals");
  return { success: true };
}


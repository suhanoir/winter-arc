"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { evaluateTaskCompletion, getDateForDay } from "@/lib/arc-engine";
import { taskSchema } from "@/lib/validations";
import { revalidatePath } from "next/cache";

export async function toggleDailyTaskAction({
  taskId,
  dayNumber,
  completed,
}: {
  taskId: string;
  dayNumber: number;
  completed: boolean;
}) {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");

  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: { arc: true },
  });

  if (!task || task.arc.userId !== session.userId) {
    throw new Error("Task not found or unauthorized");
  }

  const date = getDateForDay(task.arc.startDate, dayNumber);
  const targetVal = completed ? task.target : 0;
  const { isCompleted, isMinCompleted } = completed
    ? { isCompleted: true, isMinCompleted: true }
    : { isCompleted: false, isMinCompleted: false };

  const record = await prisma.dailyTask.upsert({
    where: {
      taskId_dayNumber: {
        taskId,
        dayNumber,
      },
    },
    update: {
      isCompleted,
      isMinCompleted,
      valueRecorded: targetVal,
      completedAt: completed ? new Date() : null,
    },
    create: {
      taskId,
      arcId: task.arcId,
      dayNumber,
      date,
      isCompleted,
      isMinCompleted,
      valueRecorded: targetVal,
      completedAt: completed ? new Date() : null,
    },
  });

  revalidatePath("/dashboard");
  revalidatePath("/today");
  revalidatePath(`/day/${dayNumber}`);
  revalidatePath("/arc");
  revalidatePath("/progress");

  return { success: true, record };
}

export async function recordTaskValueAction({
  taskId,
  dayNumber,
  valueRecorded,
  notes,
}: {
  taskId: string;
  dayNumber: number;
  valueRecorded: number;
  notes?: string;
}) {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");

  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: { arc: true },
  });

  if (!task || task.arc.userId !== session.userId) {
    throw new Error("Task not found or unauthorized");
  }

  const { isCompleted, isMinCompleted } = evaluateTaskCompletion(
    valueRecorded,
    task.target,
    task.minTarget
  );

  const date = getDateForDay(task.arc.startDate, dayNumber);

  const record = await prisma.dailyTask.upsert({
    where: {
      taskId_dayNumber: {
        taskId,
        dayNumber,
      },
    },
    update: {
      valueRecorded,
      isCompleted,
      isMinCompleted,
      notes: notes !== undefined ? notes : undefined,
      completedAt: isCompleted || isMinCompleted ? new Date() : null,
    },
    create: {
      taskId,
      arcId: task.arcId,
      dayNumber,
      date,
      valueRecorded,
      isCompleted,
      isMinCompleted,
      notes: notes || null,
      completedAt: isCompleted || isMinCompleted ? new Date() : null,
    },
  });

  revalidatePath("/dashboard");
  revalidatePath("/today");
  revalidatePath(`/day/${dayNumber}`);
  revalidatePath("/arc");
  revalidatePath("/progress");

  return { success: true, record };
}

export async function createTaskAction(data: {
  title: string;
  description?: string;
  category: string;
  target: number;
  unit: string;
  minTarget: number;
}) {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");

  const result = taskSchema.safeParse(data);
  if (!result.success) {
    throw new Error(result.error.errors[0]?.message || "Invalid task data");
  }

  const arc = await prisma.arc.findFirst({
    where: { userId: session.userId, status: "ACTIVE" },
  });

  if (!arc) throw new Error("No active Arc found");

  const newTask = await prisma.task.create({
    data: {
      arcId: arc.id,
      title: result.data.title.trim(),
      description: result.data.description?.trim() || null,
      category: result.data.category,
      target: result.data.target,
      unit: result.data.unit.trim(),
      minTarget: result.data.minTarget,
      isActive: true,
    },
  });

  revalidatePath("/dashboard");
  revalidatePath("/today");
  revalidatePath("/tasks");
  return { success: true, task: newTask };
}

export async function updateTaskAction(
  taskId: string,
  data: {
    title: string;
    description?: string;
    category: string;
    target: number;
    unit: string;
    minTarget: number;
    isActive?: boolean;
  }
) {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");

  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: { arc: true },
  });

  if (!task || task.arc.userId !== session.userId) {
    throw new Error("Task not found or unauthorized");
  }

  const updatedTask = await prisma.task.update({
    where: { id: taskId },
    data: {
      title: data.title.trim(),
      description: data.description?.trim() || null,
      category: data.category,
      target: Number(data.target),
      unit: data.unit.trim(),
      minTarget: Number(data.minTarget),
      isActive: data.isActive !== undefined ? data.isActive : task.isActive,
    },
  });

  revalidatePath("/dashboard");
  revalidatePath("/today");
  revalidatePath("/tasks");
  return { success: true, task: updatedTask };
}

export async function deleteTaskAction(taskId: string) {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");

  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: { arc: true },
  });

  if (!task || task.arc.userId !== session.userId) {
    throw new Error("Task not found or unauthorized");
  }

  await prisma.task.delete({
    where: { id: taskId },
  });

  revalidatePath("/dashboard");
  revalidatePath("/today");
  revalidatePath("/tasks");
  return { success: true };
}


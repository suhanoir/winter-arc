"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { metricSchema, metricLogSchema } from "@/lib/validations";
import { revalidatePath } from "next/cache";

export async function createMetricAction(data: {
  title: string;
  category?: string;
  unit: string;
  beforeValue: number;
  currentValue: number;
}) {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");

  const result = metricSchema.safeParse(data);
  if (!result.success) {
    throw new Error(result.error.errors[0]?.message || "Invalid metric data");
  }

  const arc = await prisma.arc.findFirst({
    where: { userId: session.userId, status: "ACTIVE" },
  });

  if (!arc) throw new Error("No active Arc found");

  const metric = await prisma.progressMetric.create({
    data: {
      arcId: arc.id,
      title: result.data.title.trim(),
      category: result.data.category || "General",
      unit: result.data.unit.trim(),
      beforeValue: Number(result.data.beforeValue),
      currentValue: Number(result.data.currentValue),
    },
  });

  revalidatePath("/progress");
  return { success: true, metric };
}

export async function updateMetricAction(
  metricId: string,
  data: {
    title: string;
    category?: string;
    unit: string;
    beforeValue: number;
    currentValue: number;
  }
) {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");

  const metric = await prisma.progressMetric.findUnique({
    where: { id: metricId },
    include: { arc: true },
  });

  if (!metric || metric.arc.userId !== session.userId) {
    throw new Error("Metric not found or unauthorized");
  }

  const updated = await prisma.progressMetric.update({
    where: { id: metricId },
    data: {
      title: data.title.trim(),
      category: data.category || metric.category,
      unit: data.unit.trim(),
      beforeValue: Number(data.beforeValue),
      currentValue: Number(data.currentValue),
    },
  });

  revalidatePath("/progress");
  return { success: true, metric: updated };
}

export async function logMetricValueAction(data: {
  metricId: string;
  dayNumber: number;
  value: number;
  notes?: string;
}) {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");

  const result = metricLogSchema.safeParse(data);
  if (!result.success) {
    throw new Error(result.error.errors[0]?.message || "Invalid log data");
  }

  const metric = await prisma.progressMetric.findUnique({
    where: { id: result.data.metricId },
    include: { arc: true },
  });

  if (!metric || metric.arc.userId !== session.userId) {
    throw new Error("Metric not found or unauthorized");
  }

  const log = await prisma.progressMetricLog.create({
    data: {
      metricId: metric.id,
      dayNumber: result.data.dayNumber,
      value: Number(result.data.value),
      notes: result.data.notes || null,
    },
  });

  await prisma.progressMetric.update({
    where: { id: metric.id },
    data: {
      currentValue: Number(result.data.value),
    },
  });

  revalidatePath("/progress");
  return { success: true, log };
}

export async function deleteMetricAction(metricId: string) {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");

  const metric = await prisma.progressMetric.findUnique({
    where: { id: metricId },
    include: { arc: true },
  });

  if (!metric || metric.arc.userId !== session.userId) {
    throw new Error("Metric not found or unauthorized");
  }

  await prisma.progressMetric.delete({
    where: { id: metricId },
  });

  revalidatePath("/progress");
  return { success: true };
}


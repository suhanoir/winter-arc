"use server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { calculateArcStats, calculateCurrentDay, compute120DayMatrix, calculateCategoryStats } from "@/lib/arc-engine";
import { addDays, startOfDay } from "date-fns";
import { revalidatePath } from "next/cache";

export async function createArcAction(data: {
  objective: string;
  focusAreas: string[];
  goals: {
    title: string;
    description?: string;
    category: string;
    targetValue?: number;
    unit?: string;
  }[];
  tasks: {
    title: string;
    description?: string;
    category: string;
    target: number;
    unit: string;
    minTarget: number;
  }[];
}) {
  const session = await getSession();
  if (!session) {
    throw new Error("Unauthorized");
  }

  const startDate = startOfDay(new Date());
  const endDate = addDays(startDate, 119); // 120 days total

  // Deactivate any existing active arcs for this user
  await prisma.arc.updateMany({
    where: { userId: session.userId, status: "ACTIVE" },
    data: { status: "COMPLETED" },
  });

  const newArc = await prisma.arc.create({
    data: {
      userId: session.userId,
      title: "WINTER ARC",
      objective: data.objective,
      startDate,
      endDate,
      status: "ACTIVE",
      focusAreas: data.focusAreas.join(","),
      goals: {
        create: data.goals.map((g) => ({
          title: g.title,
          description: g.description || "",
          category: g.category,
          targetValue: g.targetValue ? Number(g.targetValue) : null,
          unit: g.unit || "",
        })),
      },
      tasks: {
        create: data.tasks.map((t) => ({
          title: t.title,
          description: t.description || "",
          category: t.category,
          target: Number(t.target),
          unit: t.unit,
          minTarget: Number(t.minTarget),
          isActive: true,
        })),
      },
    },
    include: {
      tasks: true,
    },
  });

  // Automatically initialize Day 1 daily tasks for the user
  const day1Date = startDate;
  for (const task of newArc.tasks) {
    await prisma.dailyTask.create({
      data: {
        taskId: task.id,
        arcId: newArc.id,
        dayNumber: 1,
        date: day1Date,
        isCompleted: false,
        isMinCompleted: false,
        valueRecorded: 0,
      },
    });
  }

  // Create default progress transformation metrics based on focus areas
  await prisma.progressMetric.createMany({
    data: [
      {
        arcId: newArc.id,
        title: "Daily Focus / Deep Work",
        category: "Productivity",
        unit: "hrs/day",
        beforeValue: 1.5,
        currentValue: 1.5,
      },
      {
        arcId: newArc.id,
        title: "Daily Steps",
        category: "Health",
        unit: "steps",
        beforeValue: 4000,
        currentValue: 4000,
      },
    ],
  });

  revalidatePath("/", "layout");
  return { success: true, arcId: newArc.id };
}

export async function getActiveArcData() {
  const session = await getSession();
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    include: { settings: true },
  });

  if (!user) return null;

  const arc = await prisma.arc.findFirst({
    where: { userId: session.userId, status: "ACTIVE" },
    orderBy: { createdAt: "desc" },
    include: {
      goals: {
        orderBy: { createdAt: "asc" },
      },
      tasks: {
        where: { isActive: true },
        orderBy: { createdAt: "asc" },
      },
      dailyTasks: {
        orderBy: { date: "asc" },
      },
      checkIns: {
        orderBy: { dayNumber: "asc" },
      },
      progressMetrics: {
        include: {
          logs: {
            orderBy: { dayNumber: "asc" },
          },
        },
        orderBy: { createdAt: "asc" },
      },
      weeklyReviews: {
        orderBy: { weekNumber: "asc" },
      },
    },
  });

  if (!arc) {
    return {
      user,
      arc: null,
      stats: null,
    };
  }

  const currentDay = calculateCurrentDay(arc.startDate);
  const activeTasks = arc.tasks;

  // Ensure daily task records exist for today
  const existingTodayDailyTasks = arc.dailyTasks.filter((dt) => dt.dayNumber === currentDay);
  if (existingTodayDailyTasks.length < activeTasks.length) {
    const todayDate = addDays(startOfDay(new Date(arc.startDate)), currentDay - 1);
    const existingTaskIds = new Set(existingTodayDailyTasks.map((t) => t.taskId));

    for (const task of activeTasks) {
      if (!existingTaskIds.has(task.id)) {
        const newDailyTask = await prisma.dailyTask.create({
          data: {
            taskId: task.id,
            arcId: arc.id,
            dayNumber: currentDay,
            date: todayDate,
            isCompleted: false,
            isMinCompleted: false,
            valueRecorded: 0,
          },
        });
        arc.dailyTasks.push(newDailyTask);
      }
    }
  }

  const stats = calculateArcStats(arc.startDate, arc.dailyTasks, activeTasks.length);
  const matrix = compute120DayMatrix(arc.startDate, arc.dailyTasks, activeTasks.length);
  const categoryStats = calculateCategoryStats(arc.tasks, arc.dailyTasks);

  // Get today's checkin if exists
  const todayCheckIn = arc.checkIns.find((c) => c.dayNumber === currentDay) || null;

  return {
    user,
    arc,
    stats,
    matrix,
    categoryStats,
    currentDay,
    todayCheckIn,
  };
}

export async function updateArcAction(data: { title: string; objective: string }) {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");

  const arc = await prisma.arc.findFirst({
    where: { userId: session.userId, status: "ACTIVE" },
  });

  if (!arc) throw new Error("Arc not found");

  await prisma.arc.update({
    where: { id: arc.id },
    data: {
      title: data.title.trim(),
      objective: data.objective.trim(),
    },
  });

  revalidatePath("/", "layout");
  return { success: true };
}


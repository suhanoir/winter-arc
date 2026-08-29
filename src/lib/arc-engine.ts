import { differenceInCalendarDays, addDays, startOfDay } from "date-fns";

export interface DayStatusInfo {
  dayNumber: number;
  date: Date;
  isToday: boolean;
  isPast: boolean;
  isFuture: boolean;
  status: "PERFECT" | "COMPLETED" | "MINIMAL" | "MISSED" | "PENDING" | "FUTURE";
  completedCount: number;
  minCompletedCount: number;
  totalCount: number;
  percentage: number;
}

export interface ArcStats {
  currentDay: number;
  totalDays: number;
  daysRemaining: number;
  overallProgressPercentage: number;
  currentStreak: number;
  longestStreak: number;
  perfectDaysCount: number;
  completedDaysCount: number;
  minimalDaysCount: number;
  missedDaysCount: number;
  consistencyPercentage: number;
  isYesterdayMissed: boolean;
  isDay120Completed: boolean;
}

/**
 * Calculates current day number (1 to 120) based on Arc startDate
 */
export function calculateCurrentDay(startDate: Date): number {
  const start = startOfDay(new Date(startDate));
  const today = startOfDay(new Date());
  const diffDays = differenceInCalendarDays(today, start);
  const day = diffDays + 1;
  return Math.min(Math.max(day, 1), 120);
}

/**
 * Gets exact Date object for a given day number (1..120)
 */
export function getDateForDay(startDate: Date, dayNumber: number): Date {
  const start = startOfDay(new Date(startDate));
  return addDays(start, dayNumber - 1);
}

/**
 * Evaluates whether a daily task entry meets full target or minimum target
 */
export function evaluateTaskCompletion(
  valueRecorded: number,
  target: number,
  minTarget: number
): { isCompleted: boolean; isMinCompleted: boolean } {
  if (valueRecorded >= target && target > 0) {
    return { isCompleted: true, isMinCompleted: true };
  }
  if (valueRecorded >= minTarget && minTarget > 0) {
    return { isCompleted: false, isMinCompleted: true };
  }
  return { isCompleted: false, isMinCompleted: false };
}

/**
 * Computes status and completion metrics for all 120 days
 */
export function compute120DayMatrix(
  startDate: Date,
  dailyTasks: {
    dayNumber: number;
    isCompleted: boolean;
    isMinCompleted: boolean;
    taskId: string;
  }[],
  activeTasksCount: number
): DayStatusInfo[] {
  const currentDay = calculateCurrentDay(startDate);
  const matrix: DayStatusInfo[] = [];

  // Group daily tasks by dayNumber
  const tasksByDay = new Map<number, typeof dailyTasks>();
  for (const dt of dailyTasks) {
    const list = tasksByDay.get(dt.dayNumber) || [];
    list.push(dt);
    tasksByDay.set(dt.dayNumber, list);
  }

  for (let day = 1; day <= 120; day++) {
    const dayDate = getDateForDay(startDate, day);
    const isToday = day === currentDay;
    const isPast = day < currentDay;
    const isFuture = day > currentDay;

    const dayTasks = tasksByDay.get(day) || [];
    const totalCount = activeTasksCount > 0 ? activeTasksCount : (dayTasks.length || 1);
    const completedCount = dayTasks.filter((t) => t.isCompleted).length;
    const minOnlyCount = dayTasks.filter((t) => !t.isCompleted && t.isMinCompleted).length;
    const totalMetCount = completedCount + minOnlyCount;

    const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    let status: DayStatusInfo["status"] = "FUTURE";

    if (isFuture) {
      status = "FUTURE";
    } else if (isToday) {
      if (completedCount === totalCount && totalCount > 0) {
        status = "PERFECT";
      } else if (totalMetCount === totalCount && totalCount > 0) {
        status = "COMPLETED";
      } else if (totalMetCount > 0) {
        status = "MINIMAL";
      } else {
        status = "PENDING";
      }
    } else {
      // Past day
      if (completedCount === totalCount && totalCount > 0) {
        status = "PERFECT";
      } else if (totalMetCount === totalCount && totalCount > 0) {
        status = "COMPLETED";
      } else if (totalMetCount > 0 && totalMetCount >= Math.ceil(totalCount * 0.5)) {
        status = "MINIMAL";
      } else {
        status = "MISSED";
      }
    }

    matrix.push({
      dayNumber: day,
      date: dayDate,
      isToday,
      isPast,
      isFuture,
      status,
      completedCount,
      minCompletedCount: minOnlyCount,
      totalCount,
      percentage,
    });
  }

  return matrix;
}

/**
 * Calculates comprehensive streak, consistency, and progress stats
 */
export function calculateArcStats(
  startDate: Date,
  dailyTasks: {
    dayNumber: number;
    isCompleted: boolean;
    isMinCompleted: boolean;
    taskId: string;
  }[],
  activeTasksCount: number
): ArcStats {
  const currentDay = calculateCurrentDay(startDate);
  const matrix = compute120DayMatrix(startDate, dailyTasks, activeTasksCount);

  let perfectDaysCount = 0;
  let completedDaysCount = 0;
  let minimalDaysCount = 0;
  let missedDaysCount = 0;

  // Streak calculations
  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;

  for (let i = 0; i < matrix.length; i++) {
    const dayInfo = matrix[i];
    const isDaySuccessful =
      dayInfo.status === "PERFECT" ||
      dayInfo.status === "COMPLETED" ||
      dayInfo.status === "MINIMAL";

    if (dayInfo.isPast) {
      if (dayInfo.status === "PERFECT") perfectDaysCount++;
      else if (dayInfo.status === "COMPLETED") completedDaysCount++;
      else if (dayInfo.status === "MINIMAL") minimalDaysCount++;
      else if (dayInfo.status === "MISSED") missedDaysCount++;
    } else if (dayInfo.isToday) {
      if (isDaySuccessful) {
        if (dayInfo.status === "PERFECT") perfectDaysCount++;
        else if (dayInfo.status === "COMPLETED") completedDaysCount++;
        else if (dayInfo.status === "MINIMAL") minimalDaysCount++;
      }
    }

    if (dayInfo.isPast) {
      if (isDaySuccessful) {
        tempStreak++;
        if (tempStreak > longestStreak) longestStreak = tempStreak;
      } else {
        tempStreak = 0;
      }
    } else if (dayInfo.isToday) {
      if (isDaySuccessful) {
        tempStreak++;
        if (tempStreak > longestStreak) longestStreak = tempStreak;
      }
    }
  }

  // Calculate current active streak working backwards from today or yesterday
  const todayInfo = matrix.find((d) => d.dayNumber === currentDay);
  const isTodayActive =
    todayInfo &&
    (todayInfo.status === "PERFECT" ||
      todayInfo.status === "COMPLETED" ||
      todayInfo.status === "MINIMAL");

  let streakCount = 0;
  const startBackDay = isTodayActive ? currentDay : currentDay - 1;

  for (let d = startBackDay; d >= 1; d--) {
    const info = matrix.find((m) => m.dayNumber === d);
    if (!info) break;
    const isSuccess =
      info.status === "PERFECT" ||
      info.status === "COMPLETED" ||
      info.status === "MINIMAL";

    if (isSuccess) {
      streakCount++;
    } else {
      break;
    }
  }

  currentStreak = streakCount;

  // Check if yesterday was missed
  const yesterdayInfo = currentDay > 1 ? matrix.find((d) => d.dayNumber === currentDay - 1) : null;
  const isYesterdayMissed = yesterdayInfo ? yesterdayInfo.status === "MISSED" : false;

  const pastAndTodayCount = currentDay;
  const totalSuccessfulDays = perfectDaysCount + completedDaysCount + minimalDaysCount;
  const consistencyPercentage =
    pastAndTodayCount > 0
      ? Math.round((totalSuccessfulDays / pastAndTodayCount) * 100)
      : 100;

  const overallProgressPercentage = Math.round((currentDay / 120) * 100);
  const daysRemaining = Math.max(120 - currentDay, 0);
  const isDay120Completed = currentDay >= 120 && totalSuccessfulDays >= 90;

  return {
    currentDay,
    totalDays: 120,
    daysRemaining,
    overallProgressPercentage,
    currentStreak,
    longestStreak: Math.max(longestStreak, currentStreak),
    perfectDaysCount,
    completedDaysCount,
    minimalDaysCount,
    missedDaysCount,
    consistencyPercentage,
    isYesterdayMissed,
    isDay120Completed,
  };
}

/**
 * Gets category-based completion rates
 */
export function calculateCategoryStats(
  tasks: { id: string; category: string }[],
  dailyTasks: { taskId: string; isCompleted: boolean; isMinCompleted: boolean }[]
): { category: string; total: number; completed: number; percentage: number }[] {
  const categoryMap = new Map<string, { total: number; completed: number }>();

  // Map taskId to category
  const taskCategoryMap = new Map<string, string>();
  for (const t of tasks) {
    taskCategoryMap.set(t.id, t.category);
    if (!categoryMap.has(t.category)) {
      categoryMap.set(t.category, { total: 0, completed: 0 });
    }
  }

  for (const dt of dailyTasks) {
    const cat = taskCategoryMap.get(dt.taskId);
    if (cat && categoryMap.has(cat)) {
      const stats = categoryMap.get(cat)!;
      stats.total += 1;
      if (dt.isCompleted || dt.isMinCompleted) {
        stats.completed += 1;
      }
    }
  }

  const results: { category: string; total: number; completed: number; percentage: number }[] = [];
  categoryMap.forEach((val, cat) => {
    const percentage = val.total > 0 ? Math.round((val.completed / val.total) * 100) : 0;
    results.push({
      category: cat,
      total: val.total,
      completed: val.completed,
      percentage,
    });
  });

  return results.sort((a, b) => b.percentage - a.percentage);
}


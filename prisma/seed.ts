import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { subDays, addDays, startOfDay } from "date-fns";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding Winter Arc Database...");

  // Clean existing demo user if exists
  const existingUser = await prisma.user.findUnique({
    where: { email: "demo@winterarc.com" },
  });

  if (existingUser) {
    await prisma.user.delete({
      where: { id: existingUser.id },
    });
  }

  const passwordHash = await bcrypt.hash("password123", 10);

  // 1. Create User & Settings
  const user = await prisma.user.create({
    data: {
      name: "Alex Cyber",
      email: "demo@winterarc.com",
      passwordHash,
      settings: {
        create: {
          theme: "dark",
          coachingStyle: "direct",
          notificationsEnabled: true,
        },
      },
    },
  });

  console.log(`👤 Created Demo User: ${user.email} (Alex Cyber)`);

  // Start Date: Exactly 36 days ago so today is Day 37 / 120
  const today = startOfDay(new Date());
  const startDate = subDays(today, 36);
  const endDate = addDays(startDate, 119);

  // 2. Create Active Arc
  const arc = await prisma.arc.create({
    data: {
      userId: user.id,
      title: "WINTER ARC",
      objective: "Become physically powerful, mentally unbreakable, and master advanced systems engineering.",
      startDate,
      endDate,
      status: "ACTIVE",
      focusAreas: "Fitness,Learning,Discipline,Health,Reading,Productivity",
    },
  });

  console.log(`⚔️ Created Arc: Day 37 / 120`);

  // 3. Create Goals
  const goals = await prisma.goal.createMany({
    data: [
      {
        arcId: arc.id,
        title: "Complete 100 Heavy Training Sessions",
        description: "Progressive overload on compound movements and high cardio stamina",
        category: "Fitness",
        targetValue: 100,
        currentValue: 32,
        unit: "sessions",
        isCompleted: false,
      },
      {
        arcId: arc.id,
        title: "Code 120 Hours of Full-Stack Architecture",
        description: "Master distributed systems, Next.js, TypeScript, and clean code",
        category: "Learning",
        targetValue: 120,
        currentValue: 44.5,
        unit: "hours",
        isCompleted: false,
      },
      {
        arcId: arc.id,
        title: "Read 10 High-Impact Non-Fiction Books",
        description: "Atomic Habits, Deep Work, Meditations, Antifragile, etc.",
        category: "Reading",
        targetValue: 10,
        currentValue: 3,
        unit: "books",
        isCompleted: false,
      },
      {
        arcId: arc.id,
        title: "Master Sleep & Recovery Consistency",
        description: "Sleep 7.5+ hours every night before 11:00 PM",
        category: "Health",
        targetValue: 120,
        currentValue: 31,
        unit: "nights",
        isCompleted: false,
      },
    ],
  });

  // 4. Create Daily Tasks
  const taskConfigs = [
    {
      title: "Physical Training / Workout",
      description: "Strength workout or high-intensity cardio",
      category: "Fitness",
      target: 45,
      unit: "mins",
      minTarget: 15,
    },
    {
      title: "Deep Work / Code Architecture",
      description: "Focused distraction-free programming session",
      category: "Learning",
      target: 90,
      unit: "mins",
      minTarget: 20,
    },
    {
      title: "Read High-Impact Books",
      description: "Read physical or digital book pages",
      category: "Reading",
      target: 20,
      unit: "pages",
      minTarget: 5,
    },
    {
      title: "Hydration Protocol",
      description: "Drink 3L clean water throughout the day",
      category: "Health",
      target: 3,
      unit: "liters",
      minTarget: 1.5,
    },
    {
      title: "Dopamine & Screen Time Control",
      description: "No social media scrolling before 7:00 PM",
      category: "Discipline",
      target: 1,
      unit: "times",
      minTarget: 1,
    },
    {
      title: "Morning Mobility & Stretching",
      description: "Daily joint mobility and hip flexor stretches",
      category: "Health",
      target: 15,
      unit: "mins",
      minTarget: 5,
    },
  ];

  const createdTasks = [];
  for (const tc of taskConfigs) {
    const t = await prisma.task.create({
      data: {
        arcId: arc.id,
        title: tc.title,
        description: tc.description,
        category: tc.category,
        target: tc.target,
        unit: tc.unit,
        minTarget: tc.minTarget,
        isActive: true,
      },
    });
    createdTasks.push(t);
  }

  // 5. Populate Daily Tasks for Days 1 to 37
  console.log("📅 Generating 37 days of historical task logs and check-ins...");
  for (let day = 1; day <= 37; day++) {
    const dayDate = addDays(startDate, day - 1);
    const isDay37 = day === 37;

    for (let taskIdx = 0; taskIdx < createdTasks.length; taskIdx++) {
      const task = createdTasks[taskIdx];
      let isCompleted = false;
      let isMinCompleted = false;
      let valueRecorded = 0;

      if (isDay37) {
        // Day 37 (Today): 4 out of 6 tasks already completed
        if (taskIdx < 4) {
          isCompleted = true;
          isMinCompleted = true;
          valueRecorded = task.target;
        }
      } else {
        // Past Days: mostly completed with realistic variation
        // Day 24 had a slight dip (min completed) to test comeback
        if (day === 24) {
          if (taskIdx < 2) {
            isCompleted = false;
            isMinCompleted = true;
            valueRecorded = task.minTarget;
          } else if (taskIdx === 2) {
            isCompleted = true;
            isMinCompleted = true;
            valueRecorded = task.target;
          }
        } else {
          // Regular successful days
          const isFull = (day + taskIdx) % 7 !== 0;
          if (isFull) {
            isCompleted = true;
            isMinCompleted = true;
            valueRecorded = task.target + (taskIdx === 1 ? (day % 3) * 15 : 0);
          } else {
            isCompleted = false;
            isMinCompleted = true;
            valueRecorded = task.minTarget;
          }
        }
      }

      await prisma.dailyTask.create({
        data: {
          taskId: task.id,
          arcId: arc.id,
          dayNumber: day,
          date: dayDate,
          isCompleted,
          isMinCompleted,
          valueRecorded,
          notes: day % 5 === 0 ? "Strong focus and energy during execution." : null,
          completedAt: isCompleted || isMinCompleted ? dayDate : null,
        },
      });
    }

    // Daily Check-In for this day
    const mood = 3 + (day % 3);
    const energy = 3 + ((day + 1) % 3);
    const focus = 4;
    const stress = 1 + (day % 2);

    await prisma.dailyCheckIn.create({
      data: {
        userId: user.id,
        arcId: arc.id,
        dayNumber: day,
        date: dayDate,
        mood: Math.min(mood, 5),
        energy: Math.min(energy, 5),
        focus,
        stress,
        notes:
          day === 37
            ? "Day 37: 12-day streak going strong. Feeling sharp and ready."
            : day % 7 === 0
            ? "Completed another solid week of the Winter Arc."
            : null,
      },
    });
  }

  // 6. Create Before -> Now Transformation Metrics
  interface MetricLogItem {
    dayNumber: number;
    value: number;
    notes?: string;
  }

  interface MetricItem {
    title: string;
    category: string;
    unit: string;
    beforeValue: number;
    currentValue: number;
    logs: MetricLogItem[];
  }

  const metricsData: MetricItem[] = [
    {
      title: "Pushups (Max Set)",
      category: "Fitness",
      unit: "reps",
      beforeValue: 15,
      currentValue: 32,
      logs: [
        { dayNumber: 1, value: 15, notes: "Baseline test" },
        { dayNumber: 14, value: 22, notes: "Progress check" },
        { dayNumber: 28, value: 28, notes: "Form solid" },
        { dayNumber: 36, value: 32, notes: "Personal record" },
      ],
    },
    {
      title: "Coding Velocity",
      category: "Learning",
      unit: "hrs/week",
      beforeValue: 2.0,
      currentValue: 8.5,
      logs: [
        { dayNumber: 1, value: 2.0 },
        { dayNumber: 14, value: 5.5 },
        { dayNumber: 28, value: 7.0 },
        { dayNumber: 36, value: 8.5 },
      ],
    },
    {
      title: "Screen Time",
      category: "Discipline",
      unit: "hrs/day",
      beforeValue: 4.7,
      currentValue: 2.1,
      logs: [
        { dayNumber: 1, value: 4.7 },
        { dayNumber: 14, value: 3.5 },
        { dayNumber: 28, value: 2.6 },
        { dayNumber: 36, value: 2.1 },
      ],
    },
    {
      title: "Resting Heart Rate",
      category: "Health",
      unit: "bpm",
      beforeValue: 72,
      currentValue: 61,
      logs: [
        { dayNumber: 1, value: 72 },
        { dayNumber: 20, value: 66 },
        { dayNumber: 35, value: 61 },
      ],
    },
  ];

  for (const md of metricsData) {
    const metric = await prisma.progressMetric.create({
      data: {
        arcId: arc.id,
        title: md.title,
        category: md.category,
        unit: md.unit,
        beforeValue: md.beforeValue,
        currentValue: md.currentValue,
      },
    });

    for (const log of md.logs) {
      await prisma.progressMetricLog.create({
        data: {
          metricId: metric.id,
          dayNumber: log.dayNumber,
          value: log.value,
          date: addDays(startDate, log.dayNumber - 1),
          notes: log.notes || null,
        },
      });
    }
  }

  // 7. Create 5 Weekly Reviews
  const reviews = [
    {
      weekNumber: 1,
      whatWentWell: "Built the initial morning workout momentum and locked in the bedtime protocol.",
      whatWentWrong: "Felt friction on coding after work; needed better time block management.",
      improvements: "Shifted coding block to right after morning coffee before opening emails.",
    },
    {
      weekNumber: 2,
      whatWentWell: "Coding consistency improved dramatically with 90 min uninterrupted sessions.",
      whatWentWrong: "Skipped water hydration target twice on busy days.",
      improvements: "Kept a 1.5L bottle directly on the desk.",
    },
    {
      weekNumber: 3,
      whatWentWell: "Hit a new personal record on pushups and finished 1st full book.",
      whatWentWrong: "Weekend social events tested dopamine and sleep schedule.",
      improvements: "Set hard cutoff time at 10:30 PM on Saturday nights.",
    },
    {
      weekNumber: 4,
      whatWentWell: "100% execution on morning routine and deep work hours.",
      whatWentWrong: "Shoulder tightness from heavy lifting.",
      improvements: "Added 15 minutes of mandatory mobility and stretching.",
    },
    {
      weekNumber: 5,
      whatWentWell: "Strong discipline rhythm. No zero days philosophy helped maintain consistency.",
      whatWentWrong: "Minor distraction on Day 24, but bounced back immediately.",
      improvements: "Refined task list targets for the next 30 days.",
    },
  ];

  for (const r of reviews) {
    const startD = addDays(startDate, (r.weekNumber - 1) * 7);
    const endD = addDays(startDate, r.weekNumber * 7 - 1);

    await prisma.weeklyReview.create({
      data: {
        arcId: arc.id,
        weekNumber: r.weekNumber,
        startDate: startD,
        endDate: endD,
        tasksCompletedCount: 38,
        tasksMissedCount: 4,
        whatWentWell: r.whatWentWell,
        whatWentWrong: r.whatWentWrong,
        improvements: r.improvements,
      },
    });
  }

  console.log("✅ Seed completed successfully!");
  console.log("👉 Login credentials: demo@winterarc.com / password123");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });


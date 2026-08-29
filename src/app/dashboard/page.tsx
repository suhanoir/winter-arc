import React from "react";
import { getActiveArcData } from "@/actions/arc";
import { redirect } from "next/navigation";
import { AppLayout } from "@/components/layout/AppLayout";
import { StatCard } from "@/components/ui/StatCard";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { TaskCard } from "@/components/tasks/TaskCard";
import { CheckInWidget } from "@/components/checkin/CheckInWidget";
import { GoalItem } from "@/components/goals/GoalItem";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import {
  Flame,
  CheckCircle2,
  Calendar,
  Percent,
  Sparkles,
  ArrowRight,
  ShieldAlert,
  Target,
  Layers,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const data = await getActiveArcData();

  if (!data) {
    redirect("/login");
  }

  const { user, arc, stats, currentDay, todayCheckIn } = data;

  if (!arc || !stats) {
    return (
      <AppLayout userName={user.name}>
        <div className="rounded-2xl border border-cyber-border bg-cyber-card/90 p-8 text-center max-w-xl mx-auto my-12 space-y-4">
          <div className="w-12 h-12 rounded-full bg-cyber-cyan/10 border border-cyber-cyan/40 flex items-center justify-center text-cyber-cyan mx-auto">
            <Sparkles className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-mono font-bold uppercase text-cyber-text">
            Your mission hasn&apos;t been defined yet.
          </h2>
          <p className="text-xs text-cyber-muted">
            Initialize your 120-day Winter Arc to start tracking discipline, daily habits, and transformation.
          </p>
          <div className="pt-2">
            <Link href="/onboarding">
              <Button variant="primary" size="md">
                START YOUR WINTER ARC <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </Link>
          </div>
        </div>
      </AppLayout>
    );
  }

  // Filter today's daily tasks
  const todayTasks = arc.tasks;
  const todayRecordsMap = new Map(
    arc.dailyTasks
      .filter((dt) => dt.dayNumber === currentDay)
      .map((dt) => [dt.taskId, dt])
  );

  const completedTodayCount = Array.from(todayRecordsMap.values()).filter(
    (dt) => dt.isCompleted || dt.isMinCompleted
  ).length;

  const fullCompletedTodayCount = Array.from(todayRecordsMap.values()).filter(
    (dt) => dt.isCompleted
  ).length;

  const totalTodayTasks = todayTasks.length;
  const todayProgressPct =
    totalTodayTasks > 0 ? Math.round((completedTodayCount / totalTodayTasks) * 100) : 0;

  // Direct coaching text vs normal
  const isDirectCoach = user.settings?.coachingStyle === "direct";

  return (
    <AppLayout currentDay={currentDay} arcStatus={arc.status} userName={user.name}>
      <div className="space-y-6">
        {/* Comeback encouragement banner if yesterday was missed */}
        {stats.isYesterdayMissed && (
          <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <ShieldAlert className="w-5 h-5 text-amber-400 flex-shrink-0" />
              <div>
                <span className="text-xs font-mono font-bold text-amber-300 uppercase tracking-wider block">
                  Yesterday was missed. Today is your comeback.
                </span>
                <span className="text-xs text-cyber-muted font-sans">
                  A missed day does not define your journey. Show up today and rebuild the streak.
                </span>
              </div>
            </div>
            <Link href="/today">
              <Button variant="outline" size="sm" className="text-amber-400 border-amber-500/40 whitespace-nowrap">
                EXECUTE TODAY
              </Button>
            </Link>
          </div>
        )}

        {/* Top Arc Protocol Card */}
        <div className="rounded-2xl border border-cyber-border bg-cyber-card/95 p-5 sm:p-6 shadow-cyber-card relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-32 bg-cyber-cyan/5 blur-3xl pointer-events-none" />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-cyber-border/60 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-black uppercase tracking-widest text-cyber-cyan">
                  {arc.title}
                </span>
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded">
                  PROTOCOL ACTIVE
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-mono font-black tracking-tight text-cyber-text mt-1">
                DAY {String(currentDay).padStart(3, "0")} / 120
              </h2>
              <p className="text-xs text-cyber-muted font-sans mt-0.5 italic max-w-xl">
                &ldquo;{arc.objective}&rdquo;
              </p>
            </div>

            <div className="flex items-center gap-3 text-right">
              <div>
                <div className="text-xs font-mono text-cyber-muted uppercase">Overall Completion</div>
                <div className="text-xl font-mono font-black text-cyber-cyan">
                  {stats.overallProgressPercentage}% COMPLETE
                </div>
              </div>
            </div>
          </div>

          {/* Large Arc Progress Bar */}
          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between text-xs font-mono text-cyber-muted">
              <span>Day 1</span>
              <span>
                {120 - currentDay} DAYS REMAINING
              </span>
              <span>Day 120</span>
            </div>
            <ProgressBar
              value={stats.overallProgressPercentage}
              variant="cyan"
              size="md"
            />
          </div>
        </div>

        {/* 4 Core Quick Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <StatCard
            label="Current Streak"
            value={`${stats.currentStreak} DAYS`}
            subValue={`Best: ${stats.longestStreak}d`}
            icon={<Flame className="w-5 h-5 text-amber-400" />}
            variant={stats.currentStreak > 0 ? "cyan" : "default"}
          />
          <StatCard
            label="Today's Mission"
            value={`${completedTodayCount} / ${totalTodayTasks}`}
            subValue={`${todayProgressPct}% Met`}
            icon={<CheckCircle2 className="w-5 h-5 text-cyber-cyan" />}
            variant="cyan"
          />
          <StatCard
            label="Consistency Rate"
            value={`${stats.consistencyPercentage}%`}
            subValue={`${stats.completedDaysCount + stats.minimalDaysCount} / ${currentDay} Days`}
            icon={<Percent className="w-5 h-5 text-cyber-purple" />}
            variant="purple"
          />
          <StatCard
            label="Perfect Days"
            value={stats.perfectDaysCount}
            subValue="100% Target Met"
            icon={<Sparkles className="w-5 h-5 text-emerald-400" />}
            variant="emerald"
          />
        </div>

        {/* TODAY'S MISSION (Interactive Cards) & Daily Check-In */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Today's Mission Tasks (2 cols on large) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-mono font-bold uppercase tracking-wider text-cyber-text flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-cyber-cyan" />
                  TODAY&apos;S MISSION
                </h3>
                <p className="text-xs text-cyber-muted">
                  {isDirectCoach
                    ? "Execute without hesitation. No zero days."
                    : "Show up every day and become better than yesterday."}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Link href="/today">
                  <Button variant="outline" size="sm">
                    FULL VIEW
                  </Button>
                </Link>
                <Link href="/tasks">
                  <Button variant="ghost" size="sm">
                    <Layers className="w-3.5 h-3.5 mr-1" /> EDIT TASKS
                  </Button>
                </Link>
              </div>
            </div>

            {todayTasks.length === 0 ? (
              <div className="rounded-xl border border-cyber-border bg-cyber-card/80 p-8 text-center space-y-3">
                <p className="text-xs font-mono text-cyber-muted">Your day is currently empty.</p>
                <Link href="/tasks">
                  <Button variant="primary" size="sm">
                    ADD DAILY TASK
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {todayTasks.map((task) => {
                  const dailyRecord = todayRecordsMap.get(task.id);
                  return (
                    <TaskCard
                      key={task.id}
                      task={task}
                      dailyRecord={dailyRecord}
                      dayNumber={currentDay}
                    />
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Column: Daily Check-In Widget & Active Goals */}
          <div className="space-y-6">
            <CheckInWidget
              dayNumber={currentDay}
              existingCheckIn={todayCheckIn}
            />

            {/* Active Goals Mini Snapshot */}
            <div className="rounded-xl border border-cyber-border bg-cyber-card/90 p-5 shadow-cyber-card space-y-4">
              <div className="flex items-center justify-between border-b border-cyber-border/60 pb-3">
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-cyber-cyan" />
                  <span className="text-xs font-mono font-bold uppercase tracking-widest text-cyber-text">
                    120-Day Goals
                  </span>
                </div>
                <Link
                  href="/goals"
                  className="text-[11px] font-mono text-cyber-cyan hover:underline"
                >
                  MANAGE
                </Link>
              </div>

              {arc.goals.length === 0 ? (
                <div className="text-center py-4 text-xs font-mono text-cyber-muted">
                  No active goals set yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {arc.goals.slice(0, 3).map((goal) => {
                    const target = goal.targetValue || 0;
                    const current = goal.currentValue || 0;
                    const pct =
                      target > 0
                        ? Math.min(Math.round((current / target) * 100), 100)
                        : goal.isCompleted
                        ? 100
                        : 0;

                    return (
                      <div key={goal.id} className="space-y-1">
                        <div className="flex items-center justify-between text-xs font-mono">
                          <span className="text-cyber-text truncate max-w-[180px]">
                            {goal.title}
                          </span>
                          <span className="text-cyber-cyan font-bold">{pct}%</span>
                        </div>
                        <ProgressBar value={pct} variant="cyan" size="sm" />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}


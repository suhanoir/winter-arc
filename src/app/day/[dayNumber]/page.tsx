import React from "react";
import { getActiveArcData } from "@/actions/arc";
import { redirect, notFound } from "next/navigation";
import { AppLayout } from "@/components/layout/AppLayout";
import { TaskCard } from "@/components/tasks/TaskCard";
import { CheckInWidget } from "@/components/checkin/CheckInWidget";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Calendar, Sparkles, ShieldAlert, CheckCircle2 } from "lucide-react";
import { getDateForDay } from "@/lib/arc-engine";
import { format } from "date-fns";

export const dynamic = "force-dynamic";

export default async function DayPage({
  params,
}: {
  params: Promise<{ dayNumber: string }>;
}) {
  const { dayNumber: dayNumberParam } = await params;
  const targetDay = parseInt(dayNumberParam, 10);

  if (isNaN(targetDay) || targetDay < 1 || targetDay > 120) {
    notFound();
  }

  const data = await getActiveArcData();
  if (!data || !data.arc || !data.stats) {
    redirect("/dashboard");
  }

  const { user, arc, stats, currentDay } = data;

  const targetDate = getDateForDay(arc.startDate, targetDay);
  const formattedDate = format(targetDate, "EEEE, MMMM d, yyyy");

  const isToday = targetDay === currentDay;
  const isPast = targetDay < currentDay;
  const isFuture = targetDay > currentDay;

  const tasks = arc.tasks;
  const dayRecordsMap = new Map(
    arc.dailyTasks
      .filter((dt) => dt.dayNumber === targetDay)
      .map((dt) => [dt.taskId, dt])
  );

  const completedCount = Array.from(dayRecordsMap.values()).filter(
    (dt) => dt.isCompleted || dt.isMinCompleted
  ).length;

  const fullCount = Array.from(dayRecordsMap.values()).filter(
    (dt) => dt.isCompleted
  ).length;

  const totalTasks = tasks.length;
  const progressPct = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;

  const dayCheckIn = arc.checkIns.find((c) => c.dayNumber === targetDay) || null;

  return (
    <AppLayout currentDay={currentDay} arcStatus={arc.status} userName={user.name}>
      <div className="space-y-6 max-w-4xl mx-auto">
        {/* Navigation bar between days */}
        <div className="flex items-center justify-between">
          {targetDay > 1 ? (
            <Link href={`/day/${targetDay - 1}`}>
              <Button variant="outline" size="sm">
                <ArrowLeft className="w-4 h-4 mr-1.5" /> PREVIOUS DAY
              </Button>
            </Link>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2 font-mono text-xs text-cyber-muted">
            <Link href="/arc" className="hover:text-cyber-cyan transition-colors">
              120-Day Matrix
            </Link>
            <span>/</span>
            <span className="text-cyber-cyan font-bold">Day {targetDay}</span>
          </div>

          {targetDay < 120 ? (
            <Link href={`/day/${targetDay + 1}`}>
              <Button variant="outline" size="sm">
                NEXT DAY <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </Link>
          ) : (
            <div />
          )}
        </div>

        {/* Day Header */}
        <div className="rounded-2xl border border-cyber-border bg-cyber-card/95 p-6 shadow-cyber-card space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-cyber-border/60 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold uppercase tracking-widest text-cyber-cyan">
                  {isToday ? "CURRENT DAY PROTOCOL" : isPast ? "HISTORICAL ARCHIVE" : "UPCOMING DAY"}
                </span>
                <span className="text-[10px] font-mono text-cyber-muted bg-cyber-surface px-2 py-0.5 rounded border border-cyber-border">
                  {formattedDate}
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-mono font-black tracking-tight uppercase text-cyber-text mt-1">
                DAY {String(targetDay).padStart(3, "0")} / 120
              </h1>
            </div>

            <div className="flex items-center gap-4 text-right font-mono">
              <div>
                <span className="text-xs text-cyber-muted uppercase block">Execution</span>
                <span className="text-lg font-bold text-cyber-text">
                  {completedCount} / {totalTasks}
                </span>
              </div>
              <div className="border-l border-cyber-border/60 pl-4">
                <span className="text-xs text-cyber-muted uppercase block">Progress</span>
                <span className="text-lg font-bold text-cyber-cyan">{progressPct}%</span>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <ProgressBar value={progressPct} variant="cyan" size="md" />
          </div>
        </div>

        {/* Future day notice if viewing a future date */}
        {isFuture && (
          <div className="p-4 rounded-xl border border-cyber-border bg-cyber-surface/60 text-center font-mono text-xs text-cyber-muted">
            This is a future day in your 120-day timeline. Tasks will unlock when you reach Day {targetDay}.
          </div>
        )}

        {/* Tasks List */}
        <div className="space-y-4">
          <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-cyber-text flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-cyber-cyan" />
            TASKS FOR DAY {targetDay}
          </h3>

          <div className="space-y-3">
            {tasks.map((task) => {
              const dailyRecord = dayRecordsMap.get(task.id);
              return (
                <TaskCard
                  key={task.id}
                  task={task}
                  dailyRecord={dailyRecord}
                  dayNumber={targetDay}
                  isReadOnly={isFuture}
                />
              );
            })}
          </div>
        </div>

        {/* Check-In Record */}
        <div className="pt-2">
          <CheckInWidget
            dayNumber={targetDay}
            existingCheckIn={dayCheckIn}
            isReadOnly={isFuture}
          />
        </div>
      </div>
    </AppLayout>
  );
}


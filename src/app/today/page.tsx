import React from "react";
import { getActiveArcData } from "@/actions/arc";
import { redirect } from "next/navigation";
import { AppLayout } from "@/components/layout/AppLayout";
import { TaskCard } from "@/components/tasks/TaskCard";
import { CheckInWidget } from "@/components/checkin/CheckInWidget";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import { CalendarCheck2, ShieldCheck, ArrowRight, Sparkles, Layers } from "lucide-react";
import { format } from "date-fns";
import { getDateForDay } from "@/lib/arc-engine";

export const dynamic = "force-dynamic";

export default async function TodayPage() {
  const data = await getActiveArcData();

  if (!data || !data.arc || !data.stats) {
    redirect("/dashboard");
  }

  const { user, arc, stats, currentDay, todayCheckIn } = data;
  const todayDate = getDateForDay(arc.startDate, currentDay);
  const formattedDate = format(todayDate, "EEEE, MMMM d, yyyy");

  const todayTasks = arc.tasks;
  const todayRecordsMap = new Map(
    arc.dailyTasks
      .filter((dt) => dt.dayNumber === currentDay)
      .map((dt) => [dt.taskId, dt])
  );

  const completedCount = Array.from(todayRecordsMap.values()).filter(
    (dt) => dt.isCompleted || dt.isMinCompleted
  ).length;

  return (
    <AppLayout currentDay={currentDay} arcStatus={arc.status} userName={user.name}>
      <div className="space-y-6 max-w-4xl mx-auto">
        {/* Header Hero */}
        <div className="rounded-2xl border border-cyber-border bg-cyber-card/95 p-6 shadow-cyber-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-cyber-cyan">
                EXECUTION PROTOCOL
              </span>
              <span className="text-[10px] font-mono text-cyber-muted bg-cyber-surface px-2 py-0.5 rounded border border-cyber-border">
                {formattedDate}
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-mono font-black tracking-tight uppercase text-cyber-text mt-1">
              DAY {String(currentDay).padStart(3, "0")}
            </h1>
            <p className="text-xs text-cyber-muted font-sans mt-0.5">
              TODAY&apos;S MISSION &bull; Completed {completedCount} of {todayTasks.length} Protocols
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link href={`/day/${currentDay}`}>
              <Button variant="outline" size="sm">
                DAY LOG ARCHIVE
              </Button>
            </Link>
            <Link href="/tasks">
              <Button variant="outline" size="sm">
                <Layers className="w-3.5 h-3.5 mr-1" /> CONFIGURE
              </Button>
            </Link>
          </div>
        </div>

        {/* Philosophy Card: No Zero Days */}
        <div className="p-4 rounded-xl border border-cyber-purple/30 bg-cyber-purple/[0.06] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-cyber-purple flex-shrink-0" />
            <div>
              <span className="text-xs font-mono font-bold uppercase text-cyber-purple tracking-wider block">
                NO ZERO DAYS PHILOSOPHY
              </span>
              <p className="text-xs text-cyber-muted font-sans">
                &ldquo;Perfect isn&apos;t required. Showing up is.&rdquo; Hit at least the minimum target to keep your momentum alive.
              </p>
            </div>
          </div>
        </div>

        {/* Active Tasks Grid */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-cyber-text flex items-center gap-2">
              <CalendarCheck2 className="w-4 h-4 text-cyber-cyan" />
              DAILY EXECUTION TASKS
            </h3>
            <span className="text-xs font-mono text-cyber-cyan font-bold">
              {completedCount} / {todayTasks.length} MET
            </span>
          </div>

          {todayTasks.length === 0 ? (
            <div className="rounded-xl border border-cyber-border bg-cyber-card/80 p-8 text-center space-y-3">
              <p className="text-xs font-mono text-cyber-muted">No daily tasks defined.</p>
              <Link href="/tasks">
                <Button variant="primary" size="sm">
                  CREATE TASK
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

        {/* Today's Check-in */}
        <div className="pt-2">
          <CheckInWidget
            dayNumber={currentDay}
            existingCheckIn={todayCheckIn}
          />
        </div>
      </div>
    </AppLayout>
  );
}


import React from "react";
import { getActiveArcData } from "@/actions/arc";
import { redirect } from "next/navigation";
import { AppLayout } from "@/components/layout/AppLayout";
import { DayMatrix120 } from "@/components/arc/DayMatrix120";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import { format } from "date-fns";
import { Compass, Target, Layers, Calendar, Sparkles, ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function MyArcPage() {
  const data = await getActiveArcData();

  if (!data || !data.arc || !data.stats) {
    redirect("/dashboard");
  }

  const { user, arc, stats, matrix, currentDay } = data;
  const startDateStr = format(new Date(arc.startDate), "MMMM d, yyyy");
  const endDateStr = format(new Date(arc.endDate), "MMMM d, yyyy");
  const focusAreas = arc.focusAreas.split(",").map((f) => f.trim()).filter(Boolean);

  return (
    <AppLayout currentDay={currentDay} arcStatus={arc.status} userName={user.name}>
      <div className="space-y-6 max-w-5xl mx-auto">
        {/* Arc Overview Hero */}
        <div className="rounded-2xl border border-cyber-border bg-cyber-card/95 p-6 sm:p-8 shadow-cyber-card space-y-6 relative overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-cyber-border/60 pb-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-black uppercase tracking-widest text-cyber-cyan">
                  WINTER ARC TIMELINE
                </span>
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded">
                  {arc.status}
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-mono font-black tracking-tight text-cyber-text mt-1">
                {arc.title}
              </h1>
              <p className="text-sm text-cyber-muted font-sans mt-1 max-w-2xl italic">
                &ldquo;{arc.objective}&rdquo;
              </p>
            </div>

            <div className="text-left sm:text-right font-mono">
              <span className="text-xs text-cyber-muted uppercase block">Protocol Day</span>
              <span className="text-3xl font-black text-cyber-cyan text-glow-cyan">
                DAY {String(currentDay).padStart(3, "0")} / 120
              </span>
            </div>
          </div>

          {/* Timeline Dates & Progress */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono text-xs">
            <div className="p-3 rounded-lg bg-cyber-surface/80 border border-cyber-border">
              <span className="text-cyber-muted uppercase tracking-wider block">Start Date</span>
              <span className="text-cyber-text font-bold text-sm mt-0.5 block">{startDateStr}</span>
            </div>
            <div className="p-3 rounded-lg bg-cyber-surface/80 border border-cyber-border">
              <span className="text-cyber-muted uppercase tracking-wider block">Target Finish</span>
              <span className="text-cyber-text font-bold text-sm mt-0.5 block">{endDateStr}</span>
            </div>
            <div className="p-3 rounded-lg bg-cyber-cyan/10 border border-cyber-cyan/30">
              <span className="text-cyber-cyan uppercase tracking-wider block">Journey Progress</span>
              <span className="text-cyber-cyan font-black text-sm mt-0.5 block">
                {stats.overallProgressPercentage}% ({stats.daysRemaining} Days Left)
              </span>
            </div>
          </div>

          {/* Focus Areas Pill list */}
          <div className="space-y-2">
            <span className="text-xs font-mono font-medium uppercase tracking-wider text-cyber-muted">
              Core Focus Areas:
            </span>
            <div className="flex flex-wrap gap-2">
              {focusAreas.map((area) => (
                <span
                  key={area}
                  className="px-2.5 py-1 rounded-md text-xs font-mono font-bold uppercase tracking-wider bg-cyber-surface border border-cyber-border text-cyber-text hover:border-cyber-cyan/40 transition-colors"
                >
                  {area}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* 120-Day Interactive Matrix */}
        <DayMatrix120 matrix={matrix} currentDay={currentDay} />

        {/* Goals & Tasks Quick Reference */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Goals */}
          <div className="rounded-xl border border-cyber-border bg-cyber-card/90 p-5 shadow-cyber-card space-y-4">
            <div className="flex items-center justify-between border-b border-cyber-border/60 pb-3">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-cyber-cyan" />
                <h3 className="text-sm font-mono font-bold uppercase tracking-widest text-cyber-text">
                  Arc Goals ({arc.goals.length})
                </h3>
              </div>
              <Link href="/goals" className="text-xs font-mono text-cyber-cyan hover:underline">
                View All
              </Link>
            </div>
            <div className="space-y-3">
              {arc.goals.map((g) => (
                <div
                  key={g.id}
                  className="p-3 rounded-lg bg-cyber-surface/80 border border-cyber-border/70 flex items-center justify-between gap-2"
                >
                  <div>
                    <span className="text-[10px] font-mono text-cyber-muted uppercase">
                      {g.category}
                    </span>
                    <h4 className="text-xs font-mono font-bold text-cyber-text">{g.title}</h4>
                  </div>
                  {g.isCompleted ? (
                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30 font-bold">
                      REACHED
                    </span>
                  ) : (
                    <span className="text-xs font-mono text-cyber-cyan font-bold">
                      {g.currentValue} {g.unit || ""}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Daily Tasks */}
          <div className="rounded-xl border border-cyber-border bg-cyber-card/90 p-5 shadow-cyber-card space-y-4">
            <div className="flex items-center justify-between border-b border-cyber-border/60 pb-3">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-cyber-purple" />
                <h3 className="text-sm font-mono font-bold uppercase tracking-widest text-cyber-text">
                  Daily Protocols ({arc.tasks.length})
                </h3>
              </div>
              <Link href="/tasks" className="text-xs font-mono text-cyber-cyan hover:underline">
                Manage
              </Link>
            </div>
            <div className="space-y-3">
              {arc.tasks.map((t) => (
                <div
                  key={t.id}
                  className="p-3 rounded-lg bg-cyber-surface/80 border border-cyber-border/70 flex items-center justify-between gap-2"
                >
                  <div>
                    <span className="text-[10px] font-mono text-cyber-purple uppercase">
                      {t.category}
                    </span>
                    <h4 className="text-xs font-mono font-bold text-cyber-text">{t.title}</h4>
                  </div>
                  <div className="text-right font-mono text-xs">
                    <span className="text-cyber-text font-bold block">
                      {t.target} {t.unit}
                    </span>
                    <span className="text-[10px] text-cyber-purple">
                      Min: {t.minTarget} {t.unit}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}


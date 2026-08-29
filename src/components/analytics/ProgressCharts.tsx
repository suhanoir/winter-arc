"use client";

import React from "react";
import { ProgressBar } from "@/components/ui/ProgressBar";

interface ProgressChartsProps {
  categoryStats: {
    category: string;
    total: number;
    completed: number;
    percentage: number;
  }[];
  recentDaysData: {
    dayNumber: number;
    percentage: number;
    status: string;
  }[];
  checkIns: {
    dayNumber: number;
    mood: number;
    energy: number;
    focus: number;
  }[];
}

export function ProgressCharts({
  categoryStats,
  recentDaysData,
  checkIns,
}: ProgressChartsProps) {
  return (
    <div className="space-y-6">
      {/* Category Breakdown Bars */}
      <div className="rounded-xl border border-cyber-border bg-cyber-card/90 p-5 shadow-cyber-card space-y-4">
        <div className="border-b border-cyber-border/60 pb-3">
          <h3 className="text-sm font-mono font-bold uppercase tracking-widest text-cyber-text">
            Category Protocol Performance
          </h3>
          <p className="text-xs text-cyber-muted mt-0.5">
            Consistency rate across each operational pillar.
          </p>
        </div>

        {categoryStats.length === 0 ? (
          <div className="text-center py-6 text-xs font-mono text-cyber-muted">
            No category metrics logged yet.
          </div>
        ) : (
          <div className="space-y-3">
            {categoryStats.map((item) => (
              <div key={item.category} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-cyber-text font-bold uppercase tracking-wider">
                    {item.category}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-cyber-muted text-[11px]">
                      {item.completed} / {item.total} tasks
                    </span>
                    <span className="text-cyber-cyan font-bold w-10 text-right">
                      {item.percentage}%
                    </span>
                  </div>
                </div>
                <ProgressBar
                  value={item.percentage}
                  variant={item.percentage >= 80 ? "cyan" : item.percentage >= 50 ? "purple" : "gradient"}
                  size="sm"
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 14-Day Consistency Sparkline/Bar Chart */}
      <div className="rounded-xl border border-cyber-border bg-cyber-card/90 p-5 shadow-cyber-card space-y-4">
        <div className="border-b border-cyber-border/60 pb-3 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-mono font-bold uppercase tracking-widest text-cyber-text">
              Recent Velocity (Last 14 Days)
            </h3>
            <p className="text-xs text-cyber-muted mt-0.5">
              Daily task completion percentage.
            </p>
          </div>
          <span className="text-[10px] font-mono text-cyber-cyan bg-cyber-cyan/10 border border-cyber-cyan/30 px-2 py-0.5 rounded">
            SYS METRICS
          </span>
        </div>

        <div className="h-32 flex items-end justify-between gap-1.5 pt-4">
          {recentDaysData.slice(-14).map((d) => {
            const heightPct = Math.max(d.percentage, 8);
            let barColor = "bg-cyber-surface border-cyber-border text-cyber-muted";
            if (d.status === "PERFECT") {
              barColor = "bg-emerald-500/30 border-emerald-400 text-emerald-300 shadow-[0_0_8px_rgba(52,211,153,0.3)]";
            } else if (d.status === "COMPLETED") {
              barColor = "bg-cyber-cyan/30 border-cyber-cyan text-cyber-cyan shadow-cyan-glow-sm";
            } else if (d.status === "MINIMAL") {
              barColor = "bg-cyber-purple/30 border-cyber-purple text-cyber-purple";
            } else if (d.status === "MISSED") {
              barColor = "bg-red-500/20 border-red-500/60 text-red-400";
            }

            return (
              <div
                key={d.dayNumber}
                className="flex-1 flex flex-col items-center gap-1 group relative h-full justify-end"
              >
                {/* Tooltip */}
                <div className="absolute -top-8 hidden group-hover:flex items-center justify-center bg-black/90 text-cyber-cyan border border-cyber-cyan/40 px-1.5 py-0.5 rounded text-[9px] font-mono whitespace-nowrap z-20">
                  Day {d.dayNumber}: {d.percentage}%
                </div>

                <div
                  className={`w-full rounded-t-sm border transition-all duration-300 ${barColor}`}
                  style={{ height: `${heightPct}%` }}
                />
                <span className="text-[9px] font-mono text-cyber-muted mt-1">
                  {d.dayNumber}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mood & Energy Trends */}
      {checkIns.length > 0 && (
        <div className="rounded-xl border border-cyber-border bg-cyber-card/90 p-5 shadow-cyber-card space-y-4">
          <div className="border-b border-cyber-border/60 pb-3">
            <h3 className="text-sm font-mono font-bold uppercase tracking-widest text-cyber-text">
              Mindset & Focus Calibrations
            </h3>
            <p className="text-xs text-cyber-muted mt-0.5">
              Average ratings for the last recorded sessions.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center font-mono">
            <div className="p-3 rounded-lg bg-cyber-surface/80 border border-cyber-border">
              <span className="text-[10px] text-cyber-muted uppercase">Avg Mood</span>
              <div className="text-xl font-bold text-cyber-cyan mt-1">
                {(checkIns.reduce((acc, c) => acc + c.mood, 0) / checkIns.length).toFixed(1)} / 5
              </div>
            </div>
            <div className="p-3 rounded-lg bg-cyber-surface/80 border border-cyber-border">
              <span className="text-[10px] text-cyber-muted uppercase">Avg Energy</span>
              <div className="text-xl font-bold text-amber-400 mt-1">
                {(checkIns.reduce((acc, c) => acc + c.energy, 0) / checkIns.length).toFixed(1)} / 5
              </div>
            </div>
            <div className="p-3 rounded-lg bg-cyber-surface/80 border border-cyber-border">
              <span className="text-[10px] text-cyber-muted uppercase">Avg Focus</span>
              <div className="text-xl font-bold text-cyber-purple mt-1">
                {(checkIns.reduce((acc, c) => acc + c.focus, 0) / checkIns.length).toFixed(1)} / 5
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


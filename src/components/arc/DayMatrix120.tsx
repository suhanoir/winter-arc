"use client";

import React from "react";
import Link from "next/link";
import { DayStatusInfo } from "@/lib/arc-engine";
import { format } from "date-fns";

interface DayMatrix120Props {
  matrix: DayStatusInfo[];
  currentDay: number;
}

export function DayMatrix120({ matrix, currentDay }: DayMatrix120Props) {
  const getStatusStyles = (day: DayStatusInfo) => {
    if (day.isToday) {
      if (day.status === "PERFECT") {
        return "bg-cyber-cyan text-black font-bold border-cyber-cyan shadow-cyan-glow";
      }
      return "border-cyber-cyan text-cyber-cyan bg-cyber-cyan/15 animate-pulse shadow-cyan-glow-sm";
    }

    switch (day.status) {
      case "PERFECT":
        return "bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold hover:bg-emerald-500/30";
      case "COMPLETED":
        return "bg-cyber-cyan/20 border-cyber-cyan/60 text-cyber-cyan font-bold hover:bg-cyber-cyan/30";
      case "MINIMAL":
        return "bg-cyber-purple/20 border-cyber-purple/60 text-cyber-purple font-bold hover:bg-cyber-purple/30";
      case "MISSED":
        return "bg-red-500/10 border-red-500/40 text-red-400 hover:bg-red-500/20";
      case "PENDING":
        return "border-cyber-border bg-cyber-surface text-cyber-muted hover:border-cyber-cyan/50 hover:text-cyber-text";
      case "FUTURE":
      default:
        return "border-cyber-border/40 bg-cyber-surface/30 text-cyber-muted/40 hover:border-cyber-border/80 hover:text-cyber-muted";
    }
  };

  return (
    <div className="rounded-xl border border-cyber-border bg-cyber-card/90 p-5 shadow-cyber-card space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-cyber-border/60 pb-4">
        <div>
          <h3 className="text-sm font-mono font-bold uppercase tracking-widest text-cyber-text flex items-center gap-2">
            120-Day Protocol Matrix
            <span className="text-xs text-cyber-cyan bg-cyber-cyan/10 px-2 py-0.5 rounded border border-cyber-cyan/30">
              DAY {String(currentDay).padStart(3, "0")} ACTIVE
            </span>
          </h3>
          <p className="text-xs text-cyber-muted font-sans mt-0.5">
            Click any day to view daily mission history, logs, and check-ins.
          </p>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-3 text-[11px] font-mono flex-wrap">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500/40 border border-emerald-500" />
            <span className="text-cyber-muted">Perfect</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-cyber-cyan/40 border border-cyber-cyan" />
            <span className="text-cyber-muted">Completed</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-cyber-purple/40 border border-cyber-purple" />
            <span className="text-cyber-muted">No Zero</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-red-500/20 border border-red-500/50" />
            <span className="text-cyber-muted">Missed</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm border border-cyber-cyan bg-cyber-cyan/20 animate-pulse" />
            <span className="text-cyber-cyan font-bold">Today</span>
          </div>
        </div>
      </div>

      {/* 120 Grid */}
      <div className="grid grid-cols-6 sm:grid-cols-10 md:grid-cols-12 gap-2">
        {matrix.map((day) => {
          const style = getStatusStyles(day);
          const dateStr = format(new Date(day.date), "MMM d");

          return (
            <Link
              key={day.dayNumber}
              href={`/day/${day.dayNumber}`}
              title={`Day ${day.dayNumber} (${dateStr}) - ${day.status}: ${day.completedCount}/${day.totalCount} tasks`}
              className={`group relative flex flex-col items-center justify-center p-2 rounded-lg border text-xs font-mono transition-all duration-200 aspect-square ${style}`}
            >
              <span className="font-bold">{String(day.dayNumber).padStart(2, "0")}</span>
              <span className="text-[9px] opacity-75 hidden sm:block truncate max-w-full">
                {dateStr}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}


import React from "react";
import { Wrench, ShieldAlert, Sparkles, Clock } from "lucide-react";

export default function MaintenancePage() {
  return (
    <div className="min-h-screen bg-cyber-bg cyber-grid text-cyber-text flex flex-col items-center justify-center p-6 text-center select-none relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-cyber-cyan/10 blur-[140px] pointer-events-none -z-10" />

      <div className="max-w-lg w-full rounded-2xl border border-cyber-cyan/40 bg-cyber-card/95 p-8 sm:p-12 shadow-cyan-glow relative space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-cyber-cyan/15 border border-cyber-cyan flex items-center justify-center text-cyber-cyan mx-auto shadow-cyan-glow animate-pulse">
          <Wrench className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-amber-500/40 bg-amber-500/10 text-amber-400 text-xs font-mono font-bold uppercase tracking-widest">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
            SYSTEM CALIBRATION IN PROGRESS
          </div>

          <h1 className="text-2xl sm:text-3xl font-mono font-black uppercase tracking-tight text-cyber-text mt-2">
            PROTOCOL MAINTENANCE
          </h1>

          <p className="text-xs sm:text-sm text-cyber-muted font-sans max-w-sm mx-auto leading-relaxed pt-1">
            We are upgrading the Winter Arc core architecture and deploying a new system version. All user data and streaks are preserved.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-cyber-surface/80 border border-cyber-border font-mono text-xs text-cyber-muted space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-cyber-muted uppercase">Estimated Downtime:</span>
            <span className="text-cyber-cyan font-bold">&lt; 15 Minutes</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-cyber-muted uppercase">Status:</span>
            <span className="text-emerald-400 font-bold">Database Intact &bull; Upgrading</span>
          </div>
        </div>

        <div className="text-[11px] font-mono text-cyber-muted/80 italic">
          &ldquo;Discipline is built on systems that continuously evolve.&rdquo;
        </div>
      </div>
    </div>
  );
}

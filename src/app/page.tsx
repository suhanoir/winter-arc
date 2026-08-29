import React from "react";
import Link from "next/link";
import { Sparkles, Shield, ArrowRight, Target, Activity, Zap, CheckCircle2 } from "lucide-react";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-cyber-bg cyber-grid text-cyber-text flex flex-col justify-between relative overflow-hidden">
      {/* Top ambient glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-cyber-cyan/10 blur-[120px] pointer-events-none -z-10" />
      <div className="absolute bottom-0 right-10 w-[400px] h-[300px] bg-cyber-purple/10 blur-[120px] pointer-events-none -z-10" />

      {/* Navigation Header */}
      <header className="max-w-6xl w-full mx-auto px-6 py-6 flex items-center justify-between z-10">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-cyber-cyan/10 border border-cyber-cyan/40 flex items-center justify-center text-cyber-cyan shadow-cyan-glow-sm">
            <Sparkles className="w-4 h-4" />
          </div>
          <span className="font-mono text-sm font-black tracking-widest text-cyber-text">
            WINTER ARC
          </span>
        </div>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link
            href="/login"
            className="px-4 py-2 rounded-lg text-xs font-mono font-bold tracking-wider text-cyber-muted hover:text-cyber-cyan transition-colors"
          >
            LOGIN
          </Link>
          <Link
            href="/register"
            className="px-4 py-2 rounded-lg text-xs font-mono font-bold tracking-wider bg-cyber-cyan text-black hover:bg-cyber-cyanHover shadow-cyan-glow-sm transition-all"
          >
            START YOUR ARC
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-4xl w-full mx-auto px-6 py-12 sm:py-20 text-center z-10 my-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-cyber-cyan/30 bg-cyber-cyan/10 text-cyber-cyan text-xs font-mono font-bold uppercase tracking-widest mb-8">
          <span className="w-2 h-2 rounded-full bg-cyber-cyan animate-ping" />
          PROTOCOL ENGAGED &bull; 120-DAY SYSTEM
        </div>

        <h1 className="text-4xl sm:text-6xl md:text-7xl font-mono font-black tracking-tight leading-[1.1] uppercase text-cyber-text">
          WINTER ARC
        </h1>

        <div className="mt-4 text-2xl sm:text-4xl font-mono font-bold tracking-widest text-cyber-cyan text-glow-cyan">
          120 DAYS. ONE MISSION.
        </div>

        <p className="mt-6 text-base sm:text-lg text-cyber-muted max-w-2xl mx-auto font-sans font-normal leading-relaxed">
          Build discipline. Stay consistent. Become better than yesterday.
        </p>

        {/* Philosophy Quote */}
        <div className="mt-8 max-w-xl mx-auto p-4 rounded-xl border border-cyber-border/70 bg-cyber-card/60 backdrop-blur-md">
          <p className="text-sm font-mono text-cyber-text/90 italic">
            &ldquo;You don&apos;t need more motivation. You need a system you can follow.&rdquo;
          </p>
        </div>

        {/* Primary CTA Buttons */}
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/register"
            className="w-full sm:w-auto px-8 py-4 rounded-xl font-mono text-sm font-black uppercase tracking-widest bg-cyber-cyan text-black hover:bg-cyber-cyanHover shadow-cyan-glow hover:scale-[1.02] transition-all flex items-center justify-center gap-2"
          >
            <span>START YOUR ARC</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/login"
            className="w-full sm:w-auto px-8 py-4 rounded-xl font-mono text-sm font-bold uppercase tracking-widest border border-cyber-border bg-cyber-surface/80 text-cyber-text hover:border-cyber-cyan hover:text-cyber-cyan transition-all flex items-center justify-center"
          >
            LOGIN
          </Link>
        </div>

        {/* 4 Pillars Grid */}
        <div className="mt-16 sm:mt-24 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-left">
          <div className="p-4 rounded-xl border border-cyber-border/60 bg-cyber-card/70 backdrop-blur-sm space-y-2">
            <div className="w-8 h-8 rounded-lg bg-cyber-cyan/10 border border-cyber-cyan/30 flex items-center justify-center text-cyber-cyan">
              <Target className="w-4 h-4" />
            </div>
            <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-cyber-text">
              120-Day System
            </h3>
            <p className="text-xs text-cyber-muted font-sans">
              Dynamic day-by-day calculation from your starting date. Every day is archived.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-cyber-border/60 bg-cyber-card/70 backdrop-blur-sm space-y-2">
            <div className="w-8 h-8 rounded-lg bg-cyber-purple/10 border border-cyber-purple/30 flex items-center justify-center text-cyber-purple">
              <Shield className="w-4 h-4" />
            </div>
            <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-cyber-text">
              No Zero Days
            </h3>
            <p className="text-xs text-cyber-muted font-sans">
              Minimum targets ensure you stay in motion. Consistency over toxic perfection.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-cyber-border/60 bg-cyber-card/70 backdrop-blur-sm space-y-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Activity className="w-4 h-4" />
            </div>
            <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-cyber-text">
              Transformation
            </h3>
            <p className="text-xs text-cyber-muted font-sans">
              Before & Now tracking across fitness, coding, reading, and custom metrics.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-cyber-border/60 bg-cyber-card/70 backdrop-blur-sm space-y-2">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Zap className="w-4 h-4" />
            </div>
            <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-cyber-text">
              Weekly Reviews
            </h3>
            <p className="text-xs text-cyber-muted font-sans">
              Reflect every 7 days on wins, bottlenecks, and systematic improvements.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-6xl w-full mx-auto px-6 py-6 border-t border-cyber-border/40 flex flex-col sm:flex-row items-center justify-between text-xs font-mono text-cyber-muted gap-2 z-10">
        <div>WINTER ARC &bull; 120-DAY DISCIPLINE PROTOCOL</div>
        <div>NO ZERO DAYS &bull; SHOW UP EVERY DAY</div>
      </footer>
    </div>
  );
}


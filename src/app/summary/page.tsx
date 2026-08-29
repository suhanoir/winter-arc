"use client";

import React, { useEffect, useState } from "react";
import { getActiveArcData } from "@/actions/arc";
import { AppLayout } from "@/components/layout/AppLayout";
import { StatCard } from "@/components/ui/StatCard";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import confetti from "canvas-confetti";
import { Award, Sparkles, Flame, CheckCircle2, TrendingUp, ArrowRight, RotateCcw } from "lucide-react";

export default function SummaryPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getActiveArcData().then((res) => {
      setData(res);
      setLoading(false);
      // Trigger subtle celebration confetti
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ["#00F0FF", "#A855F7", "#10B981"],
        });
      } catch {}
    });
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-cyber-bg cyber-grid flex items-center justify-center font-mono text-xs text-cyber-cyan">
        <span className="animate-pulse">LOADING ARC SUMMARY...</span>
      </div>
    );
  }

  const arc = data?.arc;
  const stats = data?.stats;
  const metrics = arc?.progressMetrics || [];
  const goals = arc?.goals || [];

  return (
    <AppLayout currentDay={120} arcStatus="COMPLETED" userName={data?.user?.name}>
      <div className="space-y-8 max-w-4xl mx-auto text-center py-6">
        {/* Celebration Header */}
        <div className="rounded-3xl border border-cyber-cyan/40 bg-cyber-card/95 p-8 sm:p-12 shadow-cyan-glow relative overflow-hidden space-y-4">
          <div className="w-20 h-20 rounded-2xl bg-cyber-cyan/15 border border-cyber-cyan flex items-center justify-center text-cyber-cyan mx-auto shadow-cyan-glow animate-bounce">
            <Award className="w-10 h-10" />
          </div>

          <span className="text-xs font-mono font-black uppercase tracking-widest text-cyber-cyan block">
            120 DAYS PROTOCOL CONCLUDED
          </span>

          <h1 className="text-4xl sm:text-6xl font-mono font-black uppercase tracking-tight text-cyber-text">
            ARC COMPLETE
          </h1>

          <div className="text-2xl font-mono font-black text-cyber-cyan text-glow-cyan">
            120 / 120 DAYS
          </div>

          {/* Core Philosophy Quote */}
          <div className="max-w-md mx-auto p-4 rounded-xl border border-cyber-border bg-cyber-surface/60 backdrop-blur-sm mt-4">
            <p className="text-sm font-mono text-cyber-text font-bold italic">
              &ldquo;The arc ended. The discipline didn&apos;t.&rdquo;
            </p>
          </div>
        </div>

        {/* Complete Journey Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-left">
          <StatCard
            label="Consistency"
            value={`${stats?.consistencyPercentage}%`}
            subValue={`${stats?.completedDaysCount + stats?.minimalDaysCount} / 120 Days`}
            variant="cyan"
          />
          <StatCard
            label="Longest Streak"
            value={`${stats?.longestStreak} DAYS`}
            icon={<Flame className="w-5 h-5 text-amber-400" />}
            variant="purple"
          />
          <StatCard
            label="Perfect Days"
            value={stats?.perfectDaysCount || 0}
            icon={<Sparkles className="w-5 h-5 text-emerald-400" />}
            variant="emerald"
          />
          <StatCard
            label="Goals Reached"
            value={`${goals.filter((g: any) => g.isCompleted).length} / ${goals.length}`}
            icon={<CheckCircle2 className="w-5 h-5 text-cyber-cyan" />}
            variant="default"
          />
        </div>

        {/* Before vs Now Final Snapshot */}
        {metrics.length > 0 && (
          <div className="rounded-2xl border border-cyber-border bg-cyber-card/90 p-6 text-left space-y-4">
            <div className="border-b border-cyber-border/60 pb-3">
              <h3 className="text-sm font-mono font-bold uppercase tracking-widest text-cyber-text flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-cyber-cyan" />
                FINAL TRANSFORMATION AUDIT
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {metrics.map((m: any) => (
                <div
                  key={m.id}
                  className="p-4 rounded-xl bg-cyber-surface/80 border border-cyber-border space-y-2"
                >
                  <span className="text-xs font-mono font-bold text-cyber-text block truncate">
                    {m.title}
                  </span>
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-cyber-muted">Day 1: {m.beforeValue} {m.unit}</span>
                    <span className="text-cyber-cyan font-bold">
                      Now: {m.currentValue} {m.unit}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Start Another Arc CTA */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link href="/onboarding">
            <Button variant="primary" size="lg" className="shadow-cyan-glow px-8">
              <RotateCcw className="w-4 h-4 mr-2" />
              START NEXT WINTER ARC
            </Button>
          </Link>
          <Link href="/dashboard">
            <Button variant="outline" size="lg">
              RETURN TO DASHBOARD
            </Button>
          </Link>
        </div>
      </div>
    </AppLayout>
  );
}


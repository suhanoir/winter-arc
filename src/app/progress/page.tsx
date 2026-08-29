"use client";

import React, { useState, useTransition, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { StatCard } from "@/components/ui/StatCard";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { ProgressCharts } from "@/components/analytics/ProgressCharts";
import { MetricCard } from "@/components/transformation/MetricCard";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { createMetricAction } from "@/actions/transformation";
import { getActiveArcData } from "@/actions/arc";
import {
  Flame,
  CheckCircle2,
  Percent,
  Sparkles,
  TrendingUp,
  Plus,
  BarChart3,
  Activity,
  Layers,
} from "lucide-react";

export default function ProgressPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isAddMetricOpen, setIsAddMetricOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  // New Metric Form
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Fitness");
  const [unit, setUnit] = useState("reps");
  const [beforeValue, setBeforeValue] = useState("");
  const [currentValue, setCurrentValue] = useState("");

  const refreshData = async () => {
    const res = await getActiveArcData();
    setData(res);
    setLoading(false);
  };

  useEffect(() => {
    refreshData();
  }, []);

  const handleCreateMetric = (e: React.FormEvent) => {
    e.preventDefault();
    const before = parseFloat(beforeValue);
    const curr = parseFloat(currentValue) || before;
    if (isNaN(before)) return;

    startTransition(async () => {
      await createMetricAction({
        title,
        category,
        unit,
        beforeValue: before,
        currentValue: curr,
      });
      setIsAddMetricOpen(false);
      setTitle("");
      setBeforeValue("");
      setCurrentValue("");
      await refreshData();
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-cyber-bg cyber-grid flex items-center justify-center font-mono text-xs text-cyber-cyan">
        <span className="animate-pulse">LOADING ANALYTICS & METRICS...</span>
      </div>
    );
  }

  const arc = data?.arc;
  const stats = data?.stats;
  const currentDay = data?.currentDay || 1;
  const matrix = data?.matrix || [];
  const categoryStats = data?.categoryStats || [];
  const metrics = arc?.progressMetrics || [];

  const completedTasksCount = arc?.dailyTasks?.filter(
    (t: any) => t.isCompleted || t.isMinCompleted
  ).length || 0;

  return (
    <AppLayout currentDay={currentDay} arcStatus={arc?.status} userName={data?.user?.name}>
      <div className="space-y-8 max-w-5xl mx-auto">
        {/* Header */}
        <div className="rounded-2xl border border-cyber-border bg-cyber-card/95 p-6 shadow-cyber-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-cyber-cyan">
                PERFORMANCE INTELLIGENCE
              </span>
              <span className="text-[10px] font-mono text-cyber-muted bg-cyber-surface px-2 py-0.5 rounded border border-cyber-border">
                {stats?.consistencyPercentage}% CONSISTENCY
              </span>
            </div>
            <h1 className="text-3xl font-mono font-black tracking-tight uppercase text-cyber-text mt-1">
              Progress & Analytics
            </h1>
            <p className="text-xs text-cyber-muted font-sans mt-0.5">
              Comprehensive telemetry on streaks, category consistency, and physical/mental transformation.
            </p>
          </div>

          <Button
            variant="primary"
            size="md"
            onClick={() => setIsAddMetricOpen(true)}
            className="shadow-cyan-glow-sm"
          >
            <Plus className="w-4 h-4 mr-1.5" /> NEW METRIC
          </Button>
        </div>

        {/* 6 Key Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <StatCard
            label="Arc Progress"
            value={`${stats?.overallProgressPercentage}%`}
            variant="cyan"
          />
          <StatCard
            label="Consistency"
            value={`${stats?.consistencyPercentage}%`}
            variant="purple"
          />
          <StatCard
            label="Current Streak"
            value={`${stats?.currentStreak}d`}
            variant="cyan"
          />
          <StatCard
            label="Longest Streak"
            value={`${stats?.longestStreak}d`}
            variant="default"
          />
          <StatCard
            label="Perfect Days"
            value={stats?.perfectDaysCount || 0}
            variant="emerald"
          />
          <StatCard
            label="Tasks Logged"
            value={completedTasksCount}
            variant="default"
          />
        </div>

        {/* Category Breakdown & Trend Charts */}
        <ProgressCharts
          categoryStats={categoryStats}
          recentDaysData={matrix}
          checkIns={arc?.checkIns || []}
        />

        {/* TRANSFORMATION: BEFORE → NOW SECTION */}
        <div className="space-y-4 pt-4 border-t border-cyber-border/70">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-mono font-black uppercase tracking-wider text-cyber-text flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-cyber-cyan" />
                TRANSFORMATION &bull; BEFORE → NOW
              </h2>
              <p className="text-xs text-cyber-muted font-sans mt-0.5">
                Quantifiable proof of personal evolution since Day 1.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsAddMetricOpen(true)}
            >
              <Plus className="w-3.5 h-3.5 mr-1" /> ADD METRIC
            </Button>
          </div>

          {metrics.length === 0 ? (
            <div className="rounded-xl border border-cyber-border bg-cyber-card/80 p-8 text-center space-y-3">
              <p className="text-xs font-mono text-cyber-muted">No transformation metrics tracked yet.</p>
              <Button variant="primary" size="sm" onClick={() => setIsAddMetricOpen(true)}>
                CREATE FIRST METRIC
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {metrics.map((metric: any) => (
                <MetricCard
                  key={metric.id}
                  metric={metric}
                  currentDay={currentDay}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add Metric Modal */}
      <Modal
        isOpen={isAddMetricOpen}
        onClose={() => setIsAddMetricOpen(false)}
        title="Add Transformation Metric"
        subtitle="Track physical, mental, or skill progression from Before to Now"
      >
        <form onSubmit={handleCreateMetric} className="space-y-4">
          <Input
            label="Metric Name"
            required
            placeholder="e.g. Max Pushups, Coding Hours/Wk, Body Weight"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-mono font-medium uppercase tracking-wider text-cyber-muted">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg bg-cyber-surface/90 border border-cyber-border px-3.5 py-2.5 text-xs text-cyber-text focus:outline-none focus:border-cyber-cyan"
              >
                {["Fitness", "Learning", "Health", "Productivity", "Mindset", "Custom"].map(
                  (c) => (
                    <option key={c} value={c} className="bg-cyber-card text-cyber-text">
                      {c}
                    </option>
                  )
                )}
              </select>
            </div>

            <Input
              label="Unit"
              required
              placeholder="e.g. reps, hrs/wk, kg, %"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Before (Day 1 Baseline)"
              type="number"
              step="any"
              required
              placeholder="e.g. 15"
              value={beforeValue}
              onChange={(e) => setBeforeValue(e.target.value)}
            />
            <Input
              label="Current Value (Now)"
              type="number"
              step="any"
              placeholder="e.g. 32"
              value={currentValue}
              onChange={(e) => setCurrentValue(e.target.value)}
              helperText="Defaults to baseline"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsAddMetricOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={isPending}>
              Create Metric
            </Button>
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
}


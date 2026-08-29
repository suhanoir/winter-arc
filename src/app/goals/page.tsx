"use client";

import React, { useState, useTransition, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { GoalItem } from "@/components/goals/GoalItem";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { createGoalAction } from "@/actions/goals";
import { getActiveArcData } from "@/actions/arc";
import { Target, Plus, Sparkles, Filter } from "lucide-react";

export default function GoalsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  // New Goal Inputs
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Fitness");
  const [targetValue, setTargetValue] = useState("");
  const [unit, setUnit] = useState("");

  const refreshData = async () => {
    const res = await getActiveArcData();
    setData(res);
    setLoading(false);
  };

  useEffect(() => {
    refreshData();
  }, []);

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      await createGoalAction({
        title,
        description,
        category,
        targetValue: targetValue ? parseFloat(targetValue) : null,
        currentValue: 0,
        unit,
      });
      setIsAddModalOpen(false);
      setTitle("");
      setDescription("");
      setTargetValue("");
      setUnit("");
      await refreshData();
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-cyber-bg cyber-grid flex items-center justify-center font-mono text-xs text-cyber-cyan">
        <span className="animate-pulse">LOADING ARC GOALS...</span>
      </div>
    );
  }

  const arc = data?.arc;
  const currentDay = data?.currentDay || 1;
  const goals = arc?.goals || [];

  const categories = ["ALL", ...Array.from(new Set(goals.map((g: any) => g.category)))];
  const filteredGoals =
    selectedCategory === "ALL"
      ? goals
      : goals.filter((g: any) => g.category === selectedCategory);

  const completedCount = goals.filter((g: any) => g.isCompleted).length;

  return (
    <AppLayout currentDay={currentDay} arcStatus={arc?.status} userName={data?.user?.name}>
      <div className="space-y-6 max-w-5xl mx-auto">
        {/* Header */}
        <div className="rounded-2xl border border-cyber-border bg-cyber-card/95 p-6 shadow-cyber-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-cyber-cyan">
                120-DAY TARGETS
              </span>
              <span className="text-[10px] font-mono text-cyber-muted bg-cyber-surface px-2 py-0.5 rounded border border-cyber-border">
                {completedCount} of {goals.length} Reached
              </span>
            </div>
            <h1 className="text-3xl font-mono font-black tracking-tight uppercase text-cyber-text mt-1">
              Arc Goals & Milestones
            </h1>
            <p className="text-xs text-cyber-muted font-sans mt-0.5">
              Long-term ambitions tracked across your entire Winter Arc.
            </p>
          </div>

          <Button
            variant="primary"
            size="md"
            onClick={() => setIsAddModalOpen(true)}
            className="shadow-cyan-glow-sm"
          >
            <Plus className="w-4 h-4 mr-1.5" /> CREATE GOAL
          </Button>
        </div>

        {/* Category Filters */}
        {categories.length > 1 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <span className="text-xs font-mono text-cyber-muted flex items-center gap-1 mr-2">
              <Filter className="w-3.5 h-3.5" /> Filter:
            </span>
            {categories.map((cat: any) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase tracking-wider transition-all ${
                  selectedCategory === cat
                    ? "bg-cyber-cyan text-black shadow-cyan-glow-sm"
                    : "bg-cyber-surface/80 border border-cyber-border text-cyber-muted hover:text-cyber-text"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {/* Goals Grid */}
        {filteredGoals.length === 0 ? (
          <div className="rounded-xl border border-cyber-border bg-cyber-card/80 p-12 text-center space-y-3">
            <Target className="w-8 h-8 text-cyber-muted mx-auto" />
            <p className="text-xs font-mono text-cyber-muted">
              {selectedCategory === "ALL"
                ? "Your mission hasn't been defined yet."
                : `No goals found in ${selectedCategory} category.`}
            </p>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsAddModalOpen(true)}
            >
              CREATE GOAL
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredGoals.map((goal: any) => (
              <GoalItem key={goal.id} goal={goal} />
            ))}
          </div>
        )}
      </div>

      {/* Create Goal Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Create 120-Day Goal"
        subtitle="Set an ambitious milestone for your Winter Arc"
      >
        <form onSubmit={handleCreateGoal} className="space-y-4">
          <Input
            label="Goal Title"
            required
            placeholder="e.g. Complete 100 Gym Sessions"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <div className="space-y-1.5">
            <label className="block text-xs font-mono font-medium uppercase tracking-wider text-cyber-muted">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg bg-cyber-surface/90 border border-cyber-border px-3.5 py-2.5 text-sm text-cyber-text focus:outline-none focus:border-cyber-cyan"
            >
              {[
                "Fitness",
                "Health",
                "Learning",
                "Career",
                "Discipline",
                "Reading",
                "Productivity",
                "Personal",
                "Custom",
              ].map((c) => (
                <option key={c} value={c} className="bg-cyber-card text-cyber-text">
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Target Value (Optional)"
              type="number"
              step="any"
              placeholder="e.g. 100"
              value={targetValue}
              onChange={(e) => setTargetValue(e.target.value)}
            />
            <Input
              label="Unit (Optional)"
              placeholder="e.g. hours, sessions"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-mono font-medium uppercase tracking-wider text-cyber-muted">
              Description (Optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Why is this goal essential for your transformation?"
              rows={2}
              className="w-full rounded-lg bg-cyber-surface/90 border border-cyber-border p-3 text-xs text-cyber-text placeholder-cyber-muted/60 focus:outline-none focus:border-cyber-cyan"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsAddModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={isPending}>
              Create Goal
            </Button>
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
}


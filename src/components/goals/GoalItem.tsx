"use client";

import React, { useState, useTransition } from "react";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { updateGoalAction, updateGoalProgressAction, deleteGoalAction } from "@/actions/goals";
import { Target, CheckCircle2, Edit2, Trash2, Plus } from "lucide-react";

interface GoalItemProps {
  goal: {
    id: string;
    title: string;
    description?: string | null;
    category: string;
    targetValue?: number | null;
    currentValue: number;
    unit?: string | null;
    isCompleted: boolean;
  };
}

export function GoalItem({ goal }: GoalItemProps) {
  const [isPending, startTransition] = useTransition();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isProgressModalOpen, setIsProgressModalOpen] = useState(false);

  // Edit states
  const [title, setTitle] = useState(goal.title);
  const [description, setDescription] = useState(goal.description || "");
  const [category, setCategory] = useState(goal.category);
  const [targetValue, setTargetValue] = useState(
    goal.targetValue ? String(goal.targetValue) : ""
  );
  const [unit, setUnit] = useState(goal.unit || "");

  // Quick progress update
  const [progressVal, setProgressVal] = useState(String(goal.currentValue));

  const target = goal.targetValue || 0;
  const current = goal.currentValue || 0;
  const percentage = target > 0 ? Math.min(Math.round((current / target) * 100), 100) : goal.isCompleted ? 100 : 0;

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      await updateGoalAction(goal.id, {
        title,
        description,
        category,
        targetValue: targetValue ? parseFloat(targetValue) : null,
        unit,
      });
      setIsEditModalOpen(false);
    });
  };

  const handleUpdateProgress = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(progressVal);
    if (isNaN(val)) return;

    startTransition(async () => {
      await updateGoalProgressAction(goal.id, val);
      setIsProgressModalOpen(false);
    });
  };

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this goal?")) {
      startTransition(async () => {
        await deleteGoalAction(goal.id);
      });
    }
  };

  const handleToggleComplete = () => {
    startTransition(async () => {
      await updateGoalProgressAction(goal.id, current, !goal.isCompleted);
    });
  };

  return (
    <>
      <div
        className={`rounded-xl border p-5 transition-all duration-200 bg-cyber-card/90 ${
          goal.isCompleted
            ? "border-emerald-500/40 bg-emerald-500/[0.02]"
            : "border-cyber-border hover:border-cyber-cyan/40 shadow-cyber-card"
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-cyber-muted bg-cyber-surface px-2 py-0.5 rounded border border-cyber-border">
                {goal.category}
              </span>
              {goal.isCompleted && (
                <span className="flex items-center gap-1 text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded">
                  <CheckCircle2 className="w-3 h-3" /> Target Reached
                </span>
              )}
            </div>
            <h4 className="mt-2 text-base font-mono font-bold text-cyber-text tracking-wide">
              {goal.title}
            </h4>
            {goal.description && (
              <p className="mt-1 text-xs text-cyber-muted font-sans">{goal.description}</p>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setIsProgressModalOpen(true)}
              className="p-1.5 rounded-lg text-cyber-muted hover:text-cyber-cyan hover:bg-cyber-surface border border-transparent hover:border-cyber-border"
              title="Update Progress"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              onClick={() => setIsEditModalOpen(true)}
              className="p-1.5 rounded-lg text-cyber-muted hover:text-cyber-cyan hover:bg-cyber-surface border border-transparent hover:border-cyber-border"
              title="Edit Goal"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button
              onClick={handleDelete}
              className="p-1.5 rounded-lg text-cyber-muted hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/30"
              title="Delete Goal"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Target and Progress Bar */}
        <div className="mt-4 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-cyber-muted">
              {target > 0 ? (
                <>
                  <span className="text-cyber-text font-bold">{current}</span> / {target}{" "}
                  {goal.unit}
                </>
              ) : (
                <span>Milestone Goal</span>
              )}
            </span>
            <span className="text-cyber-cyan font-bold">{percentage}%</span>
          </div>

          <ProgressBar
            value={percentage}
            variant={goal.isCompleted ? "success" : "cyan"}
            size="md"
          />
        </div>
      </div>

      {/* Update Progress Modal */}
      <Modal
        isOpen={isProgressModalOpen}
        onClose={() => setIsProgressModalOpen(false)}
        title={`Update Progress: ${goal.title}`}
        subtitle={
          target > 0
            ? `Target: ${target} ${goal.unit || ""}`
            : "Update milestone completion status"
        }
      >
        <form onSubmit={handleUpdateProgress} className="space-y-4">
          <Input
            label={`Current Value ${goal.unit ? `(${goal.unit})` : ""}`}
            type="number"
            step="any"
            required
            value={progressVal}
            onChange={(e) => setProgressVal(e.target.value)}
          />

          <div className="flex items-center justify-between pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleToggleComplete}
            >
              {goal.isCompleted ? "Mark Incomplete" : "Mark Complete"}
            </Button>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setIsProgressModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm" isLoading={isPending}>
                Update
              </Button>
            </div>
          </div>
        </form>
      </Modal>

      {/* Edit Goal Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Goal"
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <Input
            label="Goal Title"
            required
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
              value={targetValue}
              onChange={(e) => setTargetValue(e.target.value)}
              placeholder="e.g. 100"
            />
            <Input
              label="Unit (Optional)"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              placeholder="e.g. hours, books"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-mono font-medium uppercase tracking-wider text-cyber-muted">
              Description (Optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="w-full rounded-lg bg-cyber-surface/90 border border-cyber-border p-3 text-xs text-cyber-text placeholder-cyber-muted/60 focus:outline-none focus:border-cyber-cyan"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsEditModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={isPending}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}


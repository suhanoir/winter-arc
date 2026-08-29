"use client";

import React, { useState, useTransition } from "react";
import { Check, Edit3, ShieldAlert, Sparkles, AlertCircle } from "lucide-react";
import { toggleDailyTaskAction, recordTaskValueAction } from "@/actions/tasks";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

interface TaskCardProps {
  task: {
    id: string;
    title: string;
    description?: string | null;
    category: string;
    target: number;
    unit: string;
    minTarget: number;
  };
  dailyRecord?: {
    id?: string;
    isCompleted: boolean;
    isMinCompleted: boolean;
    valueRecorded: number;
    notes?: string | null;
  } | null;
  dayNumber: number;
  isReadOnly?: boolean;
}

export function TaskCard({
  task,
  dailyRecord,
  dayNumber,
  isReadOnly = false,
}: TaskCardProps) {
  const [isPending, startTransition] = useTransition();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [inputValue, setInputValue] = useState<string>(
    dailyRecord?.valueRecorded ? String(dailyRecord.valueRecorded) : String(task.target)
  );
  const [notes, setNotes] = useState<string>(dailyRecord?.notes || "");

  const isCompleted = dailyRecord?.isCompleted || false;
  const isMinCompleted = dailyRecord?.isMinCompleted || false;
  const valueRecorded = dailyRecord?.valueRecorded || 0;

  const handleQuickToggle = () => {
    if (isReadOnly || isPending) return;
    const nextCompleted = !isCompleted;

    startTransition(async () => {
      await toggleDailyTaskAction({
        taskId: task.id,
        dayNumber,
        completed: nextCompleted,
      });
    });
  };

  const handleSaveRecordedValue = (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly || isPending) return;

    const numVal = parseFloat(inputValue);
    if (isNaN(numVal) || numVal < 0) return;

    startTransition(async () => {
      await recordTaskValueAction({
        taskId: task.id,
        dayNumber,
        valueRecorded: numVal,
        notes,
      });
      setIsModalOpen(false);
    });
  };

  // Determine state style
  let statusBadge = null;
  if (isCompleted) {
    statusBadge = (
      <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold uppercase tracking-wider text-cyber-cyan bg-cyber-cyan/10 border border-cyber-cyan/30 px-2 py-0.5 rounded">
        <Sparkles className="w-3 h-3" /> Target Complete
      </span>
    );
  } else if (isMinCompleted) {
    statusBadge = (
      <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold uppercase tracking-wider text-cyber-purple bg-cyber-purple/10 border border-cyber-purple/30 px-2 py-0.5 rounded">
        <ShieldAlert className="w-3 h-3" /> No Zero Day Met
      </span>
    );
  }

  return (
    <>
      <div
        className={`group relative rounded-xl border transition-all duration-300 p-4 ${
          isCompleted
            ? "border-cyber-cyan/40 bg-cyber-cyan/[0.04] shadow-cyan-glow-sm"
            : isMinCompleted
            ? "border-cyber-purple/40 bg-cyber-purple/[0.04]"
            : "border-cyber-border/80 bg-cyber-card/90 hover:border-cyber-border"
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          {/* Checkbox Button */}
          <button
            type="button"
            disabled={isReadOnly || isPending}
            onClick={handleQuickToggle}
            aria-label={isCompleted ? "Mark task incomplete" : "Mark task complete"}
            className={`mt-0.5 flex-shrink-0 w-6 h-6 rounded-md border flex items-center justify-center transition-all ${
              isCompleted
                ? "bg-cyber-cyan border-cyber-cyan text-black shadow-cyan-glow-sm"
                : isMinCompleted
                ? "bg-cyber-purple/20 border-cyber-purple text-cyber-purple"
                : "border-cyber-border bg-cyber-surface hover:border-cyber-cyan/60 hover:bg-cyber-cyan/10"
            }`}
          >
            {isCompleted && <Check className="w-4 h-4 stroke-[3]" />}
            {!isCompleted && isMinCompleted && <span className="w-2 h-2 rounded-full bg-cyber-purple" />}
          </button>

          {/* Task Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-cyber-muted bg-cyber-surface px-1.5 py-0.5 rounded border border-cyber-border/60">
                {task.category}
              </span>
              {statusBadge}
            </div>

            <h4
              className={`mt-1.5 font-mono text-sm font-bold tracking-wide transition-all truncate ${
                isCompleted
                  ? "text-cyber-cyan line-through decoration-cyber-cyan/40"
                  : "text-cyber-text"
              }`}
            >
              {task.title}
            </h4>

            {task.description && (
              <p className="mt-0.5 text-xs text-cyber-muted/80 line-clamp-1">
                {task.description}
              </p>
            )}

            {/* Target & Min Target Indicators */}
            <div className="mt-2.5 flex items-center gap-3 text-xs font-mono text-cyber-muted">
              <div>
                <span className="text-[10px] text-cyber-muted/60 uppercase">Target: </span>
                <span className="text-cyber-text font-bold">
                  {task.target} {task.unit}
                </span>
              </div>
              <div className="border-l border-cyber-border/60 pl-3">
                <span className="text-[10px] text-cyber-muted/60 uppercase">Min: </span>
                <span className="text-cyber-purple font-medium">
                  {task.minTarget} {task.unit}
                </span>
              </div>
              {valueRecorded > 0 && (
                <div className="border-l border-cyber-border/60 pl-3 text-cyber-cyan font-bold">
                  <span className="text-[10px] text-cyber-muted/60 uppercase">Logged: </span>
                  {valueRecorded} {task.unit}
                </div>
              )}
            </div>

            {dailyRecord?.notes && (
              <div className="mt-2 text-xs italic text-cyber-muted/90 bg-cyber-surface/60 p-1.5 rounded border border-cyber-border/40">
                &ldquo;{dailyRecord.notes}&rdquo;
              </div>
            )}
          </div>

          {/* Action to log exact value */}
          {!isReadOnly && (
            <button
              onClick={() => setIsModalOpen(true)}
              className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg text-cyber-muted hover:text-cyber-cyan hover:bg-cyber-surface"
              title="Log exact value & note"
            >
              <Edit3 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Record Value & Reflection Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={`Log Protocol: ${task.title}`}
        subtitle={`Target: ${task.target} ${task.unit} (No Zero Day Min: ${task.minTarget} ${task.unit})`}
      >
        <form onSubmit={handleSaveRecordedValue} className="space-y-4">
          <Input
            label={`Recorded Value (${task.unit})`}
            type="number"
            step="any"
            required
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={`e.g. ${task.target}`}
            helperText={`Enter >= ${task.minTarget} for minimum completion, >= ${task.target} for full target.`}
          />

          <div className="space-y-1.5">
            <label className="block text-xs font-mono font-medium uppercase tracking-wider text-cyber-muted">
              Execution Note (Optional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="How did this session go?"
              rows={3}
              className="w-full rounded-lg bg-cyber-surface/90 border border-cyber-border p-3 text-sm text-cyber-text placeholder-cyber-muted/60 focus:outline-none focus:border-cyber-cyan focus:ring-1 focus:ring-cyber-cyan/50"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={isPending}>
              Save Log
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}


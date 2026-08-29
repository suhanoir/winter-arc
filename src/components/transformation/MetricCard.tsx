"use client";

import React, { useState, useTransition } from "react";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { logMetricValueAction, updateMetricAction, deleteMetricAction } from "@/actions/transformation";
import { TrendingUp, TrendingDown, Plus, Edit2, Trash2 } from "lucide-react";

interface MetricCardProps {
  metric: {
    id: string;
    title: string;
    category: string;
    unit: string;
    beforeValue: number;
    currentValue: number;
    logs: {
      id: string;
      dayNumber: number;
      value: number;
      date: Date;
      notes?: string | null;
    }[];
  };
  currentDay: number;
}

export function MetricCard({ metric, currentDay }: MetricCardProps) {
  const [isPending, startTransition] = useTransition();
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Log state
  const [logValue, setLogValue] = useState(String(metric.currentValue));
  const [logNotes, setLogNotes] = useState("");

  // Edit state
  const [title, setTitle] = useState(metric.title);
  const [category, setCategory] = useState(metric.category);
  const [unit, setUnit] = useState(metric.unit);
  const [beforeValue, setBeforeValue] = useState(String(metric.beforeValue));

  const diff = metric.currentValue - metric.beforeValue;
  const isPositive = diff > 0;
  const isZero = diff === 0;

  const handleSaveLog = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(logValue);
    if (isNaN(val)) return;

    startTransition(async () => {
      await logMetricValueAction({
        metricId: metric.id,
        dayNumber: currentDay,
        value: val,
        notes: logNotes,
      });
      setIsLogModalOpen(false);
    });
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      await updateMetricAction(metric.id, {
        title,
        category,
        unit,
        beforeValue: parseFloat(beforeValue) || 0,
        currentValue: metric.currentValue,
      });
      setIsEditModalOpen(false);
    });
  };

  const handleDelete = () => {
    if (confirm("Delete this transformation metric?")) {
      startTransition(async () => {
        await deleteMetricAction(metric.id);
      });
    }
  };

  return (
    <>
      <div className="rounded-xl border border-cyber-border bg-cyber-card/90 p-5 shadow-cyber-card space-y-4 hover:border-cyber-cyan/40 transition-all">
        <div className="flex items-start justify-between">
          <div>
            <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-cyber-muted bg-cyber-surface px-2 py-0.5 rounded border border-cyber-border">
              {metric.category}
            </span>
            <h4 className="mt-1.5 text-base font-mono font-bold text-cyber-text">
              {metric.title}
            </h4>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setIsLogModalOpen(true)}
              className="p-1.5 rounded-lg text-cyber-muted hover:text-cyber-cyan hover:bg-cyber-surface border border-transparent hover:border-cyber-border"
              title="Log New Value"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              onClick={() => setIsEditModalOpen(true)}
              className="p-1.5 rounded-lg text-cyber-muted hover:text-cyber-cyan hover:bg-cyber-surface border border-transparent hover:border-cyber-border"
              title="Edit Metric"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button
              onClick={handleDelete}
              className="p-1.5 rounded-lg text-cyber-muted hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/30"
              title="Delete Metric"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Before vs Now Display */}
        <div className="grid grid-cols-2 gap-3 pt-1">
          <div className="p-3 rounded-lg bg-cyber-surface/80 border border-cyber-border/70">
            <span className="text-[10px] font-mono uppercase tracking-widest text-cyber-muted">
              BEFORE
            </span>
            <div className="mt-1 text-lg font-mono font-bold text-cyber-muted">
              {metric.beforeValue}{" "}
              <span className="text-xs font-normal">{metric.unit}</span>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-cyber-cyan/10 border border-cyber-cyan/40 shadow-cyan-glow-sm">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-widest text-cyber-cyan font-bold">
                NOW
              </span>
              {!isZero && (
                <span
                  className={`flex items-center text-[10px] font-mono font-bold ${
                    isPositive ? "text-emerald-400" : "text-amber-400"
                  }`}
                >
                  {isPositive ? (
                    <TrendingUp className="w-3 h-3 mr-0.5" />
                  ) : (
                    <TrendingDown className="w-3 h-3 mr-0.5" />
                  )}
                  {isPositive ? `+${diff}` : diff}
                </span>
              )}
            </div>
            <div className="mt-1 text-lg font-mono font-black text-cyber-cyan">
              {metric.currentValue}{" "}
              <span className="text-xs font-normal text-cyber-text">{metric.unit}</span>
            </div>
          </div>
        </div>

        {/* History log preview */}
        {metric.logs.length > 0 && (
          <div className="text-[11px] font-mono text-cyber-muted border-t border-cyber-border/40 pt-2 flex items-center justify-between">
            <span>Logged: {metric.logs.length} calibration points</span>
            <span className="text-cyber-cyan">Latest: Day {metric.logs[metric.logs.length - 1].dayNumber}</span>
          </div>
        )}
      </div>

      {/* Log Modal */}
      <Modal
        isOpen={isLogModalOpen}
        onClose={() => setIsLogModalOpen(false)}
        title={`Log Calibration: ${metric.title}`}
        subtitle={`Current Value: ${metric.currentValue} ${metric.unit}`}
      >
        <form onSubmit={handleSaveLog} className="space-y-4">
          <Input
            label={`New Value (${metric.unit})`}
            type="number"
            step="any"
            required
            value={logValue}
            onChange={(e) => setLogValue(e.target.value)}
          />

          <div className="space-y-1.5">
            <label className="block text-xs font-mono font-medium uppercase tracking-wider text-cyber-muted">
              Notes (Optional)
            </label>
            <input
              type="text"
              value={logNotes}
              onChange={(e) => setLogNotes(e.target.value)}
              placeholder="e.g. Personal record, morning weigh-in..."
              className="w-full rounded-lg bg-cyber-surface/90 border border-cyber-border px-3.5 py-2 text-xs text-cyber-text focus:outline-none focus:border-cyber-cyan"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsLogModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={isPending}>
              Save Calibration
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Metric Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Transformation Metric"
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <Input
            label="Metric Title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <Input
            label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Unit"
              required
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
            />
            <Input
              label="Before Value (Baseline)"
              type="number"
              step="any"
              required
              value={beforeValue}
              onChange={(e) => setBeforeValue(e.target.value)}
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


"use client";

import React, { useState, useTransition, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { createTaskAction, updateTaskAction, deleteTaskAction } from "@/actions/tasks";
import { getActiveArcData } from "@/actions/arc";
import { Layers, Plus, Edit2, Trash2, Shield, Check, ToggleLeft, ToggleRight } from "lucide-react";

export default function TasksPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<any>(null);
  const [isPending, startTransition] = useTransition();

  // Create/Edit Form State
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Fitness");
  const [target, setTarget] = useState("45");
  const [unit, setUnit] = useState("mins");
  const [minTarget, setMinTarget] = useState("10");

  const refreshData = async () => {
    const res = await getActiveArcData();
    setData(res);
    setLoading(false);
  };

  useEffect(() => {
    refreshData();
  }, []);

  const openCreateModal = () => {
    setEditingTask(null);
    setTitle("");
    setDescription("");
    setCategory("Fitness");
    setTarget("45");
    setUnit("mins");
    setMinTarget("10");
    setIsAddModalOpen(true);
  };

  const openEditModal = (task: any) => {
    setEditingTask(task);
    setTitle(task.title);
    setDescription(task.description || "");
    setCategory(task.category);
    setTarget(String(task.target));
    setUnit(task.unit);
    setMinTarget(String(task.minTarget));
    setIsAddModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const tgt = parseFloat(target);
    const minTgt = parseFloat(minTarget);
    if (isNaN(tgt) || tgt <= 0 || isNaN(minTgt) || minTgt <= 0) return;

    startTransition(async () => {
      if (editingTask) {
        await updateTaskAction(editingTask.id, {
          title,
          description,
          category,
          target: tgt,
          unit,
          minTarget: minTgt,
        });
      } else {
        await createTaskAction({
          title,
          description,
          category,
          target: tgt,
          unit,
          minTarget: minTgt,
        });
      }
      setIsAddModalOpen(false);
      await refreshData();
    });
  };

  const handleDelete = (taskId: string) => {
    if (confirm("Delete this daily task protocol?")) {
      startTransition(async () => {
        await deleteTaskAction(taskId);
        await refreshData();
      });
    }
  };

  const handleToggleActive = (task: any) => {
    startTransition(async () => {
      await updateTaskAction(task.id, {
        ...task,
        isActive: !task.isActive,
      });
      await refreshData();
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-cyber-bg cyber-grid flex items-center justify-center font-mono text-xs text-cyber-cyan">
        <span className="animate-pulse">LOADING TASK PROTOCOLS...</span>
      </div>
    );
  }

  const arc = data?.arc;
  const currentDay = data?.currentDay || 1;
  const tasks = arc?.tasks || [];

  return (
    <AppLayout currentDay={currentDay} arcStatus={arc?.status} userName={data?.user?.name}>
      <div className="space-y-6 max-w-5xl mx-auto">
        {/* Header */}
        <div className="rounded-2xl border border-cyber-border bg-cyber-card/95 p-6 shadow-cyber-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-cyber-cyan">
                DAILY TASK PROTOCOLS
              </span>
              <span className="text-[10px] font-mono text-cyber-muted bg-cyber-surface px-2 py-0.5 rounded border border-cyber-border">
                {tasks.length} Active Habits
              </span>
            </div>
            <h1 className="text-3xl font-mono font-black tracking-tight uppercase text-cyber-text mt-1">
              Task Configuration
            </h1>
            <p className="text-xs text-cyber-muted font-sans mt-0.5">
              Customize daily targets and No Zero Days minimum thresholds.
            </p>
          </div>

          <Button
            variant="primary"
            size="md"
            onClick={openCreateModal}
            className="shadow-cyan-glow-sm"
          >
            <Plus className="w-4 h-4 mr-1.5" /> ADD TASK
          </Button>
        </div>

        {/* Tasks List */}
        {tasks.length === 0 ? (
          <div className="rounded-xl border border-cyber-border bg-cyber-card/80 p-12 text-center space-y-3">
            <Layers className="w-8 h-8 text-cyber-muted mx-auto" />
            <p className="text-xs font-mono text-cyber-muted">Your day is empty.</p>
            <Button variant="primary" size="sm" onClick={openCreateModal}>
              ADD TASK
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {tasks.map((task: any) => (
              <div
                key={task.id}
                className="rounded-xl border border-cyber-border bg-cyber-card/90 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-cyber-cyan/40 transition-all shadow-cyber-card"
              >
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => handleToggleActive(task)}
                    className="mt-1 text-cyber-muted hover:text-cyber-cyan transition-colors"
                    title={task.isActive ? "Deactivate Task" : "Activate Task"}
                  >
                    {task.isActive ? (
                      <ToggleRight className="w-6 h-6 text-cyber-cyan" />
                    ) : (
                      <ToggleLeft className="w-6 h-6 text-cyber-muted" />
                    )}
                  </button>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-cyber-muted bg-cyber-surface px-1.5 py-0.5 rounded border border-cyber-border">
                        {task.category}
                      </span>
                      {!task.isActive && (
                        <span className="text-[10px] font-mono text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/30">
                          Inactive
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm sm:text-base font-mono font-bold text-cyber-text mt-1">
                      {task.title}
                    </h3>
                    {task.description && (
                      <p className="text-xs text-cyber-muted font-sans mt-0.5">
                        {task.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-6 font-mono text-xs border-t sm:border-t-0 border-cyber-border/40 pt-3 sm:pt-0">
                  <div className="text-left sm:text-right">
                    <div>
                      <span className="text-cyber-muted text-[10px] uppercase">Target: </span>
                      <span className="text-cyber-text font-bold">
                        {task.target} {task.unit}
                      </span>
                    </div>
                    <div className="text-cyber-purple text-[11px]">
                      <span className="text-[10px] opacity-75 uppercase">No Zero Min: </span>
                      <span className="font-bold">
                        {task.minTarget} {task.unit}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEditModal(task)}
                      className="p-1.5 rounded-lg text-cyber-muted hover:text-cyber-cyan hover:bg-cyber-surface border border-transparent hover:border-cyber-border"
                      title="Edit Task"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(task.id)}
                      className="p-1.5 rounded-lg text-cyber-muted hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/30"
                      title="Delete Task"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Task Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title={editingTask ? "Edit Daily Task Protocol" : "Add Daily Task Protocol"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Task Title"
            required
            placeholder="e.g. Read Non-fiction"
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

          <div className="grid grid-cols-3 gap-2">
            <Input
              label="Target"
              type="number"
              step="any"
              required
              value={target}
              onChange={(e) => setTarget(e.target.value)}
            />
            <Input
              label="Unit"
              required
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
            />
            <Input
              label="Min Target"
              type="number"
              step="any"
              required
              value={minTarget}
              onChange={(e) => setMinTarget(e.target.value)}
              helperText="For No Zero Days"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-mono font-medium uppercase tracking-wider text-cyber-muted">
              Description (Optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Why is this daily habit important?"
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
              {editingTask ? "Save Changes" : "Add Task"}
            </Button>
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
}


"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createArcAction } from "@/actions/arc";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Sparkles, ArrowRight, ArrowLeft, Check, Plus, Trash2, Shield, Target, Award } from "lucide-react";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

const FOCUS_AREAS_LIST = [
  { id: "Fitness", label: "Fitness & Strength", desc: "Workouts, endurance, mobility" },
  { id: "Health", label: "Health & Vitality", desc: "Hydration, sleep, nutrition" },
  { id: "Learning", label: "Learning & Skills", desc: "Coding, languages, study" },
  { id: "Career", label: "Career & Business", desc: "Deep work, projects, growth" },
  { id: "Discipline", label: "Pure Discipline", desc: "Dopamine control, wake up on time" },
  { id: "Reading", label: "Reading & Wisdom", desc: "Daily pages, philosophy, knowledge" },
  { id: "Productivity", label: "Productivity", desc: "Organization, execution, tasks" },
  { id: "Personal", label: "Personal Mindset", desc: "Meditation, journaling, calm" },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [objective, setObjective] = useState(
    "Become physically stronger, mentally disciplined, and consistently sharp."
  );
  const [selectedFocusAreas, setSelectedFocusAreas] = useState<string[]>([
    "Fitness",
    "Learning",
    "Discipline",
    "Reading",
  ]);

  const [goals, setGoals] = useState<
    {
      title: string;
      category: string;
      description?: string;
      targetValue?: number;
      unit?: string;
    }[]
  >([
    {
      title: "Hit 100 Gym / Workout Sessions",
      category: "Fitness",
      description: "Consistent progressive overload & strength training",
      targetValue: 100,
      unit: "sessions",
    },
    {
      title: "Code 120 Hours of Deep Engineering",
      category: "Learning",
      description: "Build production apps and master architecture",
      targetValue: 120,
      unit: "hours",
    },
    {
      title: "Read 10 High-Impact Books",
      category: "Reading",
      description: "Non-fiction, discipline, and systems",
      targetValue: 10,
      unit: "books",
    },
  ]);

  const [tasks, setTasks] = useState<
    {
      title: string;
      category: string;
      description?: string;
      target: number;
      unit: string;
      minTarget: number;
    }[]
  >([
    {
      title: "Physical Training / Workout",
      category: "Fitness",
      description: "Lift weights or cardio training",
      target: 45,
      unit: "mins",
      minTarget: 15,
    },
    {
      title: "Deep Work / Programming",
      category: "Learning",
      description: "Distraction-free coding or learning session",
      target: 90,
      unit: "mins",
      minTarget: 20,
    },
    {
      title: "Read Non-Fiction Books",
      category: "Reading",
      description: "Expand knowledge and critical thinking",
      target: 20,
      unit: "pages",
      minTarget: 5,
    },
    {
      title: "Hydration & Sleep Protocol",
      category: "Health",
      description: "Drink 3L water and sleep 7.5+ hours",
      target: 1,
      unit: "times",
      minTarget: 1,
    },
    {
      title: "Daily Discipline & No Social Media Doomscroll",
      category: "Discipline",
      description: "Control digital distractions before evening",
      target: 1,
      unit: "times",
      minTarget: 1,
    },
  ]);

  // Temporary item inputs for adding
  const [newGoalTitle, setNewGoalTitle] = useState("");
  const [newGoalCat, setNewGoalCat] = useState("Fitness");
  const [newGoalTarget, setNewGoalTarget] = useState("");
  const [newGoalUnit, setNewGoalUnit] = useState("");

  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskCat, setNewTaskCat] = useState("Fitness");
  const [newTaskTarget, setNewTaskTarget] = useState("45");
  const [newTaskUnit, setNewTaskUnit] = useState("mins");
  const [newTaskMin, setNewTaskMin] = useState("10");

  const toggleFocusArea = (id: string) => {
    if (selectedFocusAreas.includes(id)) {
      if (selectedFocusAreas.length > 1) {
        setSelectedFocusAreas(selectedFocusAreas.filter((a) => a !== id));
      }
    } else {
      setSelectedFocusAreas([...selectedFocusAreas, id]);
    }
  };

  const handleAddGoal = () => {
    if (!newGoalTitle.trim()) return;
    setGoals([
      ...goals,
      {
        title: newGoalTitle.trim(),
        category: newGoalCat,
        targetValue: newGoalTarget ? parseFloat(newGoalTarget) : undefined,
        unit: newGoalUnit.trim() || undefined,
      },
    ]);
    setNewGoalTitle("");
    setNewGoalTarget("");
    setNewGoalUnit("");
  };

  const handleRemoveGoal = (index: number) => {
    setGoals(goals.filter((_, i) => i !== index));
  };

  const handleAddTask = () => {
    if (!newTaskTitle.trim()) return;
    const tgt = parseFloat(newTaskTarget) || 1;
    const minTgt = parseFloat(newTaskMin) || Math.max(tgt * 0.25, 1);
    setTasks([
      ...tasks,
      {
        title: newTaskTitle.trim(),
        category: newTaskCat,
        target: tgt,
        unit: newTaskUnit.trim() || "times",
        minTarget: minTgt,
      },
    ]);
    setNewTaskTitle("");
  };

  const handleRemoveTask = (index: number) => {
    setTasks(tasks.filter((_, i) => i !== index));
  };

  const handleFinalSubmit = () => {
    setError(null);
    if (!objective.trim()) {
      setError("Please specify your objective");
      setStep(1);
      return;
    }
    if (selectedFocusAreas.length === 0) {
      setError("Please select at least 1 focus area");
      setStep(2);
      return;
    }
    if (goals.length === 0) {
      setError("Please add at least 1 goal");
      setStep(3);
      return;
    }
    if (tasks.length === 0) {
      setError("Please add at least 1 daily task");
      setStep(4);
      return;
    }

    startTransition(async () => {
      try {
        await createArcAction({
          objective,
          focusAreas: selectedFocusAreas,
          goals,
          tasks,
        });
        setStep(5);
      } catch (err: any) {
        setError(err.message || "Failed to initialize Arc");
      }
    });
  };

  return (
    <div className="min-h-screen bg-cyber-bg cyber-grid flex flex-col justify-between p-4 sm:p-6 relative text-cyber-text">
      {/* Top Header */}
      <div className="max-w-3xl w-full mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-cyber-cyan/10 border border-cyber-cyan/40 flex items-center justify-center text-cyber-cyan">
            <Sparkles className="w-4 h-4" />
          </div>
          <span className="font-mono text-xs font-black tracking-widest text-cyber-text">
            WINTER ARC ONBOARDING
          </span>
        </div>
        <ThemeToggle />
      </div>

      {/* Main Container */}
      <div className="max-w-3xl w-full mx-auto my-auto py-6">
        <div className="rounded-2xl border border-cyber-border bg-cyber-card/95 p-6 sm:p-8 shadow-cyber-card backdrop-blur-md space-y-6">
          {/* Progress Indicator */}
          {step < 5 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono text-cyber-muted">
                <span className="uppercase tracking-wider text-cyber-cyan font-bold">
                  Step {step} of 4
                </span>
                <span>
                  {step === 1 && "Prime Objective"}
                  {step === 2 && "Focus Areas"}
                  {step === 3 && "120-Day Goals"}
                  {step === 4 && "Daily Execution Tasks"}
                </span>
              </div>
              <div className="w-full bg-cyber-surfaceLight/80 h-1.5 rounded-full overflow-hidden border border-cyber-border/40">
                <div
                  className="h-full bg-cyber-cyan rounded-full transition-all duration-300 shadow-cyan-glow-sm"
                  style={{ width: `${(step / 4) * 100}%` }}
                />
              </div>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono">
              {error}
            </div>
          )}

          {/* STEP 1: Main Objective */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-mono font-black tracking-tight uppercase text-cyber-text">
                  What are you working toward?
                </h2>
                <p className="text-xs text-cyber-muted mt-1 font-sans">
                  Define your core objective for this 120-day journey. This will be your compass.
                </p>
              </div>

              <div className="space-y-2">
                <textarea
                  value={objective}
                  onChange={(e) => setObjective(e.target.value)}
                  rows={4}
                  className="w-full rounded-xl bg-cyber-surface/90 border border-cyber-border p-4 text-sm text-cyber-text placeholder-cyber-muted/60 focus:outline-none focus:border-cyber-cyan focus:ring-1 focus:ring-cyber-cyan/50 font-mono"
                  placeholder="e.g. Become stronger, healthier and more disciplined."
                />
                <p className="text-[11px] font-mono text-cyber-muted italic">
                  &ldquo;A disciplined mind with a clear mission cannot be stopped.&rdquo;
                </p>
              </div>

              <div className="flex justify-end pt-4">
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  onClick={() => {
                    if (objective.trim().length >= 5) setStep(2);
                    else setError("Please enter a valid mission objective (5+ characters)");
                  }}
                >
                  NEXT: FOCUS AREAS <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </div>
          )}

          {/* STEP 2: Focus Areas */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-mono font-black tracking-tight uppercase text-cyber-text">
                  Select Focus Areas
                </h2>
                <p className="text-xs text-cyber-muted mt-1 font-sans">
                  Pick the dimensions of your life you are upgrading during this Winter Arc.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {FOCUS_AREAS_LIST.map((area) => {
                  const isSelected = selectedFocusAreas.includes(area.id);
                  return (
                    <div
                      key={area.id}
                      onClick={() => toggleFocusArea(area.id)}
                      className={`cursor-pointer p-3.5 rounded-xl border transition-all flex items-start justify-between ${
                        isSelected
                          ? "border-cyber-cyan bg-cyber-cyan/10 shadow-cyan-glow-sm"
                          : "border-cyber-border bg-cyber-surface/60 hover:border-cyber-border hover:bg-cyber-surface"
                      }`}
                    >
                      <div>
                        <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-cyber-text">
                          {area.label}
                        </h4>
                        <p className="text-[11px] text-cyber-muted mt-0.5">{area.desc}</p>
                      </div>
                      <div
                        className={`w-5 h-5 rounded flex items-center justify-center border transition-colors ${
                          isSelected
                            ? "bg-cyber-cyan border-cyber-cyan text-black"
                            : "border-cyber-border bg-cyber-card"
                        }`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-4">
                <Button type="button" variant="outline" size="sm" onClick={() => setStep(1)}>
                  <ArrowLeft className="w-4 h-4 mr-1" /> BACK
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  onClick={() => {
                    if (selectedFocusAreas.length > 0) setStep(3);
                    else setError("Select at least 1 focus area");
                  }}
                >
                  NEXT: DEFINE GOALS <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </div>
          )}

          {/* STEP 3: Goals */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-mono font-black tracking-tight uppercase text-cyber-text">
                  Define 120-Day Goals
                </h2>
                <p className="text-xs text-cyber-muted mt-1 font-sans">
                  What specific targets do you want to accomplish by Day 120?
                </p>
              </div>

              {/* Goal List */}
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {goals.map((g, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-lg border border-cyber-border bg-cyber-surface/80 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono font-semibold uppercase text-cyber-cyan bg-cyber-cyan/10 px-1.5 py-0.2 rounded border border-cyber-cyan/30">
                          {g.category}
                        </span>
                        <span className="text-xs font-mono font-bold text-cyber-text">
                          {g.title}
                        </span>
                      </div>
                      {g.targetValue && (
                        <div className="text-[11px] font-mono text-cyber-muted mt-0.5">
                          Target: {g.targetValue} {g.unit || ""}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveGoal(idx)}
                      className="p-1 rounded text-cyber-muted hover:text-red-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Add New Goal Box */}
              <div className="p-3.5 rounded-xl border border-cyber-border/70 bg-cyber-surface/40 space-y-3">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyber-muted">
                  Add Custom Goal
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="Goal Title"
                    value={newGoalTitle}
                    onChange={(e) => setNewGoalTitle(e.target.value)}
                    className="sm:col-span-2 rounded-lg bg-cyber-surface border border-cyber-border px-3 py-2 text-xs text-cyber-text focus:outline-none focus:border-cyber-cyan"
                  />
                  <select
                    value={newGoalCat}
                    onChange={(e) => setNewGoalCat(e.target.value)}
                    className="rounded-lg bg-cyber-surface border border-cyber-border px-3 py-2 text-xs text-cyber-text focus:outline-none focus:border-cyber-cyan"
                  >
                    {selectedFocusAreas.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  <input
                    type="number"
                    placeholder="Target (Optional)"
                    value={newGoalTarget}
                    onChange={(e) => setNewGoalTarget(e.target.value)}
                    className="rounded-lg bg-cyber-surface border border-cyber-border px-3 py-2 text-xs text-cyber-text focus:outline-none focus:border-cyber-cyan"
                  />
                  <input
                    type="text"
                    placeholder="Unit (e.g. books, hours)"
                    value={newGoalUnit}
                    onChange={(e) => setNewGoalUnit(e.target.value)}
                    className="rounded-lg bg-cyber-surface border border-cyber-border px-3 py-2 text-xs text-cyber-text focus:outline-none focus:border-cyber-cyan"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="col-span-2 sm:col-span-1"
                    onClick={handleAddGoal}
                  >
                    <Plus className="w-3.5 h-3.5 mr-1" /> ADD GOAL
                  </Button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4">
                <Button type="button" variant="outline" size="sm" onClick={() => setStep(2)}>
                  <ArrowLeft className="w-4 h-4 mr-1" /> BACK
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  onClick={() => {
                    if (goals.length > 0) setStep(4);
                    else setError("Add at least 1 goal");
                  }}
                >
                  NEXT: DAILY TASKS <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </div>
          )}

          {/* STEP 4: Daily Tasks (with No Zero Days philosophy) */}
          {step === 4 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-mono font-black tracking-tight uppercase text-cyber-text">
                  Daily Execution Protocol
                </h2>
                <p className="text-xs text-cyber-muted mt-1 font-sans">
                  Set daily habits. Each task includes a <strong>Target</strong> and a{" "}
                  <strong>No Zero Days Minimum</strong> so you never break momentum.
                </p>
              </div>

              {/* Task List */}
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {tasks.map((t, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-lg border border-cyber-border bg-cyber-surface/80 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono font-semibold uppercase text-cyber-purple bg-cyber-purple/10 px-1.5 py-0.2 rounded border border-cyber-purple/30">
                          {t.category}
                        </span>
                        <span className="text-xs font-mono font-bold text-cyber-text">
                          {t.title}
                        </span>
                      </div>
                      <div className="text-[11px] font-mono text-cyber-muted mt-0.5 flex gap-3">
                        <span>
                          Target: <strong className="text-cyber-text">{t.target} {t.unit}</strong>
                        </span>
                        <span>
                          No Zero Min: <strong className="text-cyber-purple">{t.minTarget} {t.unit}</strong>
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveTask(idx)}
                      className="p-1 rounded text-cyber-muted hover:text-red-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Add New Task Box */}
              <div className="p-3.5 rounded-xl border border-cyber-border/70 bg-cyber-surface/40 space-y-3">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyber-muted">
                  Add Daily Task
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="Task Title (e.g. Read 20 pages)"
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    className="sm:col-span-2 rounded-lg bg-cyber-surface border border-cyber-border px-3 py-2 text-xs text-cyber-text focus:outline-none focus:border-cyber-cyan"
                  />
                  <select
                    value={newTaskCat}
                    onChange={(e) => setNewTaskCat(e.target.value)}
                    className="rounded-lg bg-cyber-surface border border-cyber-border px-3 py-2 text-xs text-cyber-text focus:outline-none focus:border-cyber-cyan"
                  >
                    {selectedFocusAreas.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="number"
                    placeholder="Target"
                    value={newTaskTarget}
                    onChange={(e) => setNewTaskTarget(e.target.value)}
                    className="rounded-lg bg-cyber-surface border border-cyber-border px-3 py-2 text-xs text-cyber-text focus:outline-none focus:border-cyber-cyan"
                  />
                  <input
                    type="text"
                    placeholder="Unit (mins, pages)"
                    value={newTaskUnit}
                    onChange={(e) => setNewTaskUnit(e.target.value)}
                    className="rounded-lg bg-cyber-surface border border-cyber-border px-3 py-2 text-xs text-cyber-text focus:outline-none focus:border-cyber-cyan"
                  />
                  <input
                    type="number"
                    placeholder="Min Target"
                    value={newTaskMin}
                    onChange={(e) => setNewTaskMin(e.target.value)}
                    className="rounded-lg bg-cyber-surface border border-cyber-border px-3 py-2 text-xs text-cyber-text focus:outline-none focus:border-cyber-cyan"
                  />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={handleAddTask}
                >
                  <Plus className="w-3.5 h-3.5 mr-1" /> ADD TASK
                </Button>
              </div>

              <div className="flex items-center justify-between pt-4">
                <Button type="button" variant="outline" size="sm" onClick={() => setStep(3)}>
                  <ArrowLeft className="w-4 h-4 mr-1" /> BACK
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  isLoading={isPending}
                  onClick={handleFinalSubmit}
                  className="shadow-cyan-glow"
                >
                  ENGAGE WINTER ARC <Sparkles className="w-4 h-4 ml-1.5" />
                </Button>
              </div>
            </div>
          )}

          {/* STEP 5: Launch Celebration */}
          {step === 5 && (
            <div className="text-center py-8 space-y-6">
              <div className="w-16 h-16 rounded-full bg-cyber-cyan/15 border border-cyber-cyan flex items-center justify-center text-cyber-cyan mx-auto shadow-cyan-glow animate-pulse">
                <Award className="w-8 h-8" />
              </div>

              <div className="space-y-2">
                <span className="text-xs font-mono font-bold uppercase tracking-widest text-cyber-cyan">
                  PROTOCOL INITIATED
                </span>
                <h2 className="text-3xl sm:text-4xl font-mono font-black uppercase tracking-tight text-cyber-text">
                  YOUR ARC BEGINS NOW.
                </h2>
                <div className="text-2xl font-mono font-bold text-cyber-cyan text-glow-cyan">
                  DAY 1 / 120
                </div>
                <p className="text-xs sm:text-sm text-cyber-muted max-w-md mx-auto font-sans pt-2">
                  &ldquo;Show up every day and become better. Perfect isn&apos;t required. Showing up is.&rdquo;
                </p>
              </div>

              <div className="pt-4">
                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  onClick={() => router.push("/dashboard")}
                  className="shadow-cyan-glow px-10"
                >
                  ENTER DASHBOARD <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="text-center text-[10px] font-mono text-cyber-muted/60">
        WINTER ARC &bull; 120-DAY TRANSFORMATION JOURNAL
      </div>
    </div>
  );
}


"use client";

import React, { useState, useTransition, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { saveWeeklyReviewAction } from "@/actions/reviews";
import { getActiveArcData } from "@/actions/arc";
import { format } from "date-fns";
import { BookOpenCheck, CheckCircle2, AlertCircle, Sparkles, Plus, Calendar } from "lucide-react";

export default function WeeklyReviewPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedWeek, setSelectedWeek] = useState<number>(1);
  const [isWriteModalOpen, setIsWriteModalOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  // Review fields
  const [whatWentWell, setWhatWentWell] = useState("");
  const [whatWentWrong, setWhatWentWrong] = useState("");
  const [improvements, setImprovements] = useState("");

  const refreshData = async () => {
    const res = await getActiveArcData();
    setData(res);
    if (res?.currentDay) {
      const currentWeek = Math.min(Math.ceil(res.currentDay / 7), 17);
      setSelectedWeek(currentWeek);
    }
    setLoading(false);
  };

  useEffect(() => {
    refreshData();
  }, []);

  const openWriteModal = (weekNum: number) => {
    const existing = data?.arc?.weeklyReviews?.find((r: any) => r.weekNumber === weekNum);
    setSelectedWeek(weekNum);
    setWhatWentWell(existing?.whatWentWell || "");
    setWhatWentWrong(existing?.whatWentWrong || "");
    setImprovements(existing?.improvements || "");
    setIsWriteModalOpen(true);
  };

  const handleSaveReview = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      await saveWeeklyReviewAction({
        weekNumber: selectedWeek,
        whatWentWell,
        whatWentWrong,
        improvements,
      });
      setIsWriteModalOpen(false);
      await refreshData();
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-cyber-bg cyber-grid flex items-center justify-center font-mono text-xs text-cyber-cyan">
        <span className="animate-pulse">LOADING WEEKLY REVIEWS...</span>
      </div>
    );
  }

  const arc = data?.arc;
  const currentDay = data?.currentDay || 1;
  const currentWeekNumber = Math.min(Math.ceil(currentDay / 7), 17);
  const reviews = arc?.weeklyReviews || [];

  return (
    <AppLayout currentDay={currentDay} arcStatus={arc?.status} userName={data?.user?.name}>
      <div className="space-y-6 max-w-5xl mx-auto">
        {/* Header */}
        <div className="rounded-2xl border border-cyber-border bg-cyber-card/95 p-6 shadow-cyber-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-cyber-cyan">
                7-DAY CALIBRATION LOG
              </span>
              <span className="text-[10px] font-mono text-cyber-muted bg-cyber-surface px-2 py-0.5 rounded border border-cyber-border">
                WEEK {currentWeekNumber} OF 17 ACTIVE
              </span>
            </div>
            <h1 className="text-3xl font-mono font-black tracking-tight uppercase text-cyber-text mt-1">
              Weekly Reviews
            </h1>
            <p className="text-xs text-cyber-muted font-sans mt-0.5">
              Reflect systematically every 7 days. Identify bottlenecks, celebrate wins, and refine your system.
            </p>
          </div>

          <Button
            variant="primary"
            size="md"
            onClick={() => openWriteModal(currentWeekNumber)}
            className="shadow-cyan-glow-sm"
          >
            <Plus className="w-4 h-4 mr-1.5" /> LOG WEEK {currentWeekNumber} REVIEW
          </Button>
        </div>

        {/* 17 Weeks Navigation Grid */}
        <div className="rounded-xl border border-cyber-border bg-cyber-card/90 p-5 space-y-3">
          <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-cyber-muted">
            120-Day 17-Week Arc Index
          </h3>
          <div className="grid grid-cols-3 sm:grid-cols-6 md:grid-cols-9 lg:grid-cols-17 gap-2">
            {Array.from({ length: 17 }).map((_, i) => {
              const weekNum = i + 1;
              const hasReview = reviews.some((r: any) => r.weekNumber === weekNum);
              const isCurrent = weekNum === currentWeekNumber;
              const isFuture = weekNum > currentWeekNumber;

              return (
                <button
                  key={weekNum}
                  onClick={() => openWriteModal(weekNum)}
                  className={`p-2.5 rounded-lg border text-xs font-mono text-center transition-all ${
                    hasReview
                      ? "bg-cyber-cyan/15 border-cyber-cyan text-cyber-cyan font-bold shadow-cyan-glow-sm"
                      : isCurrent
                      ? "border-cyber-cyan bg-cyber-cyan/10 text-cyber-cyan animate-pulse font-bold"
                      : isFuture
                      ? "border-cyber-border/40 bg-cyber-surface/30 text-cyber-muted/40 cursor-default"
                      : "border-cyber-border bg-cyber-surface/70 text-cyber-muted hover:text-cyber-text hover:border-cyber-border"
                  }`}
                >
                  <span className="block text-[10px] opacity-75">W</span>
                  <span className="font-bold">{weekNum}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Logged Reviews Feed */}
        <div className="space-y-4">
          <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-cyber-text flex items-center gap-2">
            <BookOpenCheck className="w-4 h-4 text-cyber-cyan" />
            COMPLETED WEEKLY REVIEWS ({reviews.length})
          </h3>

          {reviews.length === 0 ? (
            <div className="rounded-xl border border-cyber-border bg-cyber-card/80 p-12 text-center space-y-3">
              <BookOpenCheck className="w-8 h-8 text-cyber-muted mx-auto" />
              <p className="text-xs font-mono text-cyber-muted">
                No weekly reviews logged yet. Write your first calibration for Week {currentWeekNumber}.
              </p>
              <Button
                variant="primary"
                size="sm"
                onClick={() => openWriteModal(currentWeekNumber)}
              >
                LOG WEEK {currentWeekNumber} REVIEW
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((rev: any) => (
                <div
                  key={rev.id}
                  className="rounded-xl border border-cyber-border bg-cyber-card/90 p-5 sm:p-6 shadow-cyber-card space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-cyber-border/60 pb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-mono font-bold uppercase bg-cyber-cyan/10 border border-cyber-cyan/30 text-cyber-cyan px-2.5 py-1 rounded">
                        WEEK {rev.weekNumber}
                      </span>
                      <span className="text-xs font-mono text-cyber-muted">
                        Days {(rev.weekNumber - 1) * 7 + 1} to {Math.min(rev.weekNumber * 7, 120)}
                      </span>
                    </div>

                    <div className="flex items-center gap-4 text-xs font-mono">
                      <span className="text-emerald-400">
                        ✓ {rev.tasksCompletedCount} Completed
                      </span>
                      <span className="text-cyber-muted">
                        ✕ {rev.tasksMissedCount} Missed
                      </span>
                      <button
                        onClick={() => openWriteModal(rev.weekNumber)}
                        className="text-cyber-cyan hover:underline font-bold"
                      >
                        Edit
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-sans">
                    <div className="p-3.5 rounded-lg bg-cyber-surface/80 border border-cyber-border/80 space-y-1">
                      <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-400 block">
                        What Went Well
                      </span>
                      <p className="text-cyber-text leading-relaxed whitespace-pre-wrap">
                        {rev.whatWentWell}
                      </p>
                    </div>

                    <div className="p-3.5 rounded-lg bg-cyber-surface/80 border border-cyber-border/80 space-y-1">
                      <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-amber-400 block">
                        What Went Wrong
                      </span>
                      <p className="text-cyber-text leading-relaxed whitespace-pre-wrap">
                        {rev.whatWentWrong}
                      </p>
                    </div>

                    <div className="p-3.5 rounded-lg bg-cyber-surface/80 border border-cyber-border/80 space-y-1">
                      <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-cyber-cyan block">
                        Next Week Improvements
                      </span>
                      <p className="text-cyber-text leading-relaxed whitespace-pre-wrap">
                        {rev.improvements}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Write/Edit Review Modal */}
      <Modal
        isOpen={isWriteModalOpen}
        onClose={() => setIsWriteModalOpen(false)}
        title={`Weekly Review: Week ${selectedWeek}`}
        subtitle={`Days ${(selectedWeek - 1) * 7 + 1} to ${Math.min(selectedWeek * 7, 120)} Calibration`}
      >
        <form onSubmit={handleSaveReview} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-mono font-medium uppercase tracking-wider text-emerald-400">
              1. What went well this week?
            </label>
            <textarea
              required
              rows={3}
              value={whatWentWell}
              onChange={(e) => setWhatWentWell(e.target.value)}
              placeholder="Habits executed consistently, physical breakthroughs, mental wins..."
              className="w-full rounded-lg bg-cyber-surface/90 border border-cyber-border p-3 text-xs text-cyber-text placeholder-cyber-muted/60 focus:outline-none focus:border-cyber-cyan"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-mono font-medium uppercase tracking-wider text-amber-400">
              2. What went wrong or challenged you?
            </label>
            <textarea
              required
              rows={3}
              value={whatWentWrong}
              onChange={(e) => setWhatWentWrong(e.target.value)}
              placeholder="Missed targets, friction points, distractions..."
              className="w-full rounded-lg bg-cyber-surface/90 border border-cyber-border p-3 text-xs text-cyber-text placeholder-cyber-muted/60 focus:outline-none focus:border-cyber-cyan"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-mono font-medium uppercase tracking-wider text-cyber-cyan">
              3. What will you systematically improve next week?
            </label>
            <textarea
              required
              rows={3}
              value={improvements}
              onChange={(e) => setImprovements(e.target.value)}
              placeholder="Concrete adjustments to schedule, environment, or discipline..."
              className="w-full rounded-lg bg-cyber-surface/90 border border-cyber-border p-3 text-xs text-cyber-text placeholder-cyber-muted/60 focus:outline-none focus:border-cyber-cyan"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsWriteModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={isPending}>
              Save Review
            </Button>
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
}


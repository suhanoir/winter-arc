"use client";

import React, { useState, useTransition } from "react";
import { saveDailyCheckInAction } from "@/actions/checkin";
import { Button } from "@/components/ui/Button";
import { Sparkles, CheckCircle2 } from "lucide-react";

interface CheckInWidgetProps {
  dayNumber: number;
  existingCheckIn?: {
    mood: number;
    energy: number;
    focus: number;
    stress: number;
    notes?: string | null;
  } | null;
  isReadOnly?: boolean;
}

export function CheckInWidget({
  dayNumber,
  existingCheckIn,
  isReadOnly = false,
}: CheckInWidgetProps) {
  const [isPending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);

  const [mood, setMood] = useState(existingCheckIn?.mood || 4);
  const [energy, setEnergy] = useState(existingCheckIn?.energy || 4);
  const [focus, setFocus] = useState(existingCheckIn?.focus || 4);
  const [stress, setStress] = useState(existingCheckIn?.stress || 2);
  const [notes, setNotes] = useState(existingCheckIn?.notes || "");

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) return;

    startTransition(async () => {
      await saveDailyCheckInAction({
        dayNumber,
        mood,
        energy,
        focus,
        stress,
        notes,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    });
  };

  const renderRatingRow = (
    label: string,
    value: number,
    onChange: (val: number) => void,
    colorClass: string
  ) => {
    return (
      <div className="flex items-center justify-between py-1.5">
        <span className="text-xs font-mono text-cyber-muted uppercase tracking-wider">{label}</span>
        <div className="flex items-center gap-1.5">
          {[1, 2, 3, 4, 5].map((lvl) => (
            <button
              key={lvl}
              type="button"
              disabled={isReadOnly || isPending}
              onClick={() => onChange(lvl)}
              className={`w-5 h-5 rounded-full border transition-all flex items-center justify-center text-[10px] font-mono ${
                lvl <= value
                  ? `${colorClass} text-black font-bold border-transparent`
                  : "border-cyber-border bg-cyber-surface/60 text-cyber-muted hover:border-cyber-cyan/40"
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="rounded-xl border border-cyber-border bg-cyber-card/90 p-5 shadow-cyber-card">
      <div className="flex items-center justify-between border-b border-cyber-border/60 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold uppercase tracking-widest text-cyber-cyan">
              Daily Check-In
            </span>
            <span className="text-[10px] font-mono text-cyber-muted bg-cyber-surface px-1.5 py-0.5 rounded border border-cyber-border">
              DAY {String(dayNumber).padStart(3, "0")}
            </span>
          </div>
          <p className="text-xs text-cyber-muted mt-0.5">
            Calibrate your mind, body & discipline.
          </p>
        </div>
        {saved && (
          <span className="flex items-center gap-1 text-xs font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded">
            <CheckCircle2 className="w-3.5 h-3.5" /> Synced
          </span>
        )}
      </div>

      <form onSubmit={handleSave} className="mt-4 space-y-4">
        <div className="space-y-1 divide-y divide-cyber-border/40">
          {renderRatingRow("Mood", mood, setMood, "bg-cyber-cyan shadow-cyan-glow-sm")}
          {renderRatingRow("Energy", energy, setEnergy, "bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.4)]")}
          {renderRatingRow("Focus", focus, setFocus, "bg-cyber-purple shadow-purple-glow-sm")}
          {renderRatingRow("Stress", stress, setStress, "bg-red-400 shadow-[0_0_8px_rgba(248,113,113,0.4)]")}
        </div>

        <div className="space-y-1.5 pt-2">
          <label className="block text-xs font-mono font-medium uppercase tracking-wider text-cyber-muted">
            How was today?
          </label>
          <textarea
            disabled={isReadOnly || isPending}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Log what you learned, obstacles overcome, or your mindset today..."
            rows={3}
            className="w-full rounded-lg bg-cyber-surface/90 border border-cyber-border p-3 text-xs text-cyber-text placeholder-cyber-muted/60 focus:outline-none focus:border-cyber-cyan focus:ring-1 focus:ring-cyber-cyan/50"
          />
        </div>

        {!isReadOnly && (
          <div className="flex justify-end pt-1">
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={isPending}
            >
              <Sparkles className="w-3.5 h-3.5 mr-1" />
              Save Check-In
            </Button>
          </div>
        )}
      </form>
    </div>
  );
}


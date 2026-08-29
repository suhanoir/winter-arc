"use client";

import React, { useState, useTransition, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useTheme } from "@/components/theme/ThemeProvider";
import { updateProfileAction, updatePasswordAction, updateSettingsAction } from "@/actions/settings";
import { updateArcAction, getActiveArcData } from "@/actions/arc";
import { format } from "date-fns";
import {
  User,
  Lock,
  Sun,
  Moon,
  Volume2,
  Bell,
  Compass,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isPending, startTransition] = useTransition();

  // Feedback states
  const [profileMsg, setProfileMsg] = useState<{ text: string; error?: boolean } | null>(null);
  const [passwordMsg, setPasswordMsg] = useState<{ text: string; error?: boolean } | null>(null);
  const [arcMsg, setArcMsg] = useState<{ text: string; error?: boolean } | null>(null);
  const [prefMsg, setPrefMsg] = useState<string | null>(null);

  // Form states
  const [name, setName] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [coachingStyle, setCoachingStyle] = useState("normal");
  const [notifications, setNotifications] = useState(true);

  // Arc Form states
  const [arcTitle, setArcTitle] = useState("");
  const [arcObjective, setArcObjective] = useState("");

  const refreshData = async () => {
    const res = await getActiveArcData();
    setData(res);
    if (res?.user) {
      setName(res.user.name);
      setCoachingStyle(res.user.settings?.coachingStyle || "normal");
      setNotifications(res.user.settings?.notificationsEnabled ?? true);
    }
    if (res?.arc) {
      setArcTitle(res.arc.title);
      setArcObjective(res.arc.objective);
    }
    setLoading(false);
  };

  useEffect(() => {
    refreshData();
  }, []);

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    startTransition(async () => {
      const res = await updateProfileAction(name);
      if (res?.error) {
        setProfileMsg({ text: res.error, error: true });
      } else {
        setProfileMsg({ text: "Profile updated successfully" });
        await refreshData();
      }
    });
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMsg(null);
    startTransition(async () => {
      const res = await updatePasswordAction(currentPassword, newPassword);
      if (res?.error) {
        setPasswordMsg({ text: res.error, error: true });
      } else {
        setPasswordMsg({ text: "Password changed successfully" });
        setCurrentPassword("");
        setNewPassword("");
      }
    });
  };

  const handleThemeChange = (newTheme: "dark" | "light") => {
    setTheme(newTheme);
    startTransition(async () => {
      await updateSettingsAction({ theme: newTheme });
      setPrefMsg("Theme updated");
      setTimeout(() => setPrefMsg(null), 2500);
    });
  };

  const handleCoachingChange = (style: "normal" | "direct") => {
    setCoachingStyle(style);
    startTransition(async () => {
      await updateSettingsAction({ coachingStyle: style });
      setPrefMsg("Coaching style updated");
      setTimeout(() => setPrefMsg(null), 2500);
    });
  };

  const handleToggleNotifications = () => {
    const nextVal = !notifications;
    setNotifications(nextVal);
    startTransition(async () => {
      await updateSettingsAction({ notificationsEnabled: nextVal });
      setPrefMsg("Notification preference saved");
      setTimeout(() => setPrefMsg(null), 2500);
    });
  };

  const handleUpdateArc = (e: React.FormEvent) => {
    e.preventDefault();
    setArcMsg(null);
    startTransition(async () => {
      try {
        await updateArcAction({ title: arcTitle, objective: arcObjective });
        setArcMsg({ text: "Arc parameters updated successfully" });
        await refreshData();
      } catch (err: any) {
        setArcMsg({ text: err.message || "Failed to update Arc", error: true });
      }
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-cyber-bg cyber-grid flex items-center justify-center font-mono text-xs text-cyber-cyan">
        <span className="animate-pulse">LOADING SETTINGS...</span>
      </div>
    );
  }

  const arc = data?.arc;
  const currentDay = data?.currentDay || 1;
  const startDateStr = arc ? format(new Date(arc.startDate), "MMMM d, yyyy") : "";
  const endDateStr = arc ? format(new Date(arc.endDate), "MMMM d, yyyy") : "";

  return (
    <AppLayout currentDay={currentDay} arcStatus={arc?.status} userName={data?.user?.name}>
      <div className="space-y-8 max-w-4xl mx-auto">
        {/* Header */}
        <div className="rounded-2xl border border-cyber-border bg-cyber-card/95 p-6 shadow-cyber-card">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-cyber-cyan">
            SYSTEM PREFERENCES
          </span>
          <h1 className="text-3xl font-mono font-black tracking-tight uppercase text-cyber-text mt-1">
            Settings & Control Panel
          </h1>
          <p className="text-xs text-cyber-muted font-sans mt-0.5">
            Configure profile authentication, theme appearance, coaching tone, and Arc parameters.
          </p>
        </div>

        {prefMsg && (
          <div className="p-3 rounded-lg bg-cyber-cyan/10 border border-cyber-cyan/30 text-cyber-cyan text-xs font-mono flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> {prefMsg}
          </div>
        )}

        {/* 1. APPEARANCE & THEME */}
        <div className="rounded-xl border border-cyber-border bg-cyber-card/90 p-5 sm:p-6 shadow-cyber-card space-y-4">
          <div className="border-b border-cyber-border/60 pb-3">
            <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-cyber-text flex items-center gap-2">
              <Sun className="w-4 h-4 text-cyber-cyan" />
              APPEARANCE & THEME
            </h3>
            <p className="text-xs text-cyber-muted">
              Select between Minimal Cyberpunk Dark and Clean Modern Light mode.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => handleThemeChange("dark")}
              className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all ${
                theme === "dark"
                  ? "border-cyber-cyan bg-cyber-cyan/10 text-cyber-cyan shadow-cyan-glow-sm"
                  : "border-cyber-border bg-cyber-surface/60 text-cyber-muted hover:border-cyber-border"
              }`}
            >
              <Moon className="w-6 h-6" />
              <span className="text-xs font-mono font-bold uppercase tracking-wider">
                CYBER DARK (DEFAULT)
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleThemeChange("light")}
              className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all ${
                theme === "light"
                  ? "border-cyber-cyan bg-cyber-cyan/10 text-cyber-cyan shadow-cyan-glow-sm"
                  : "border-cyber-border bg-cyber-surface/60 text-cyber-muted hover:border-cyber-border"
              }`}
            >
              <Sun className="w-6 h-6" />
              <span className="text-xs font-mono font-bold uppercase tracking-wider">
                CLEAN LIGHT
              </span>
            </button>
          </div>
        </div>

        {/* 2. COACHING STYLE & NOTIFICATIONS */}
        <div className="rounded-xl border border-cyber-border bg-cyber-card/90 p-5 sm:p-6 shadow-cyber-card space-y-4">
          <div className="border-b border-cyber-border/60 pb-3">
            <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-cyber-text flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-cyber-purple" />
              DISCIPLINE STYLE & NOTIFICATIONS
            </h3>
            <p className="text-xs text-cyber-muted">
              Adjust UI message tone and notification flags.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-mono font-medium uppercase tracking-wider text-cyber-muted mb-2">
                Coaching Message Style
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleCoachingChange("normal")}
                  className={`p-3 rounded-lg border text-xs font-mono font-bold uppercase transition-all ${
                    coachingStyle === "normal"
                      ? "border-cyber-cyan bg-cyber-cyan/10 text-cyber-cyan"
                      : "border-cyber-border bg-cyber-surface text-cyber-muted"
                  }`}
                >
                  Balanced / Encouraging
                </button>
                <button
                  type="button"
                  onClick={() => handleCoachingChange("direct")}
                  className={`p-3 rounded-lg border text-xs font-mono font-bold uppercase transition-all ${
                    coachingStyle === "direct"
                      ? "border-cyber-cyan bg-cyber-cyan/10 text-cyber-cyan"
                      : "border-cyber-border bg-cyber-surface text-cyber-muted"
                  }`}
                >
                  Direct / High Discipline
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <div>
                <span className="text-xs font-mono font-bold uppercase text-cyber-text block">
                  Daily Check-in Reminder Flag
                </span>
                <span className="text-xs text-cyber-muted">
                  Show active badge on navigation for incomplete daily missions.
                </span>
              </div>
              <button
                type="button"
                onClick={handleToggleNotifications}
                className={`px-3 py-1.5 rounded-lg border text-xs font-mono font-bold uppercase transition-all ${
                  notifications
                    ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-400"
                    : "bg-cyber-surface border-cyber-border text-cyber-muted"
                }`}
              >
                {notifications ? "ENABLED" : "MUTED"}
              </button>
            </div>
          </div>
        </div>

        {/* 3. PROFILE & PASSWORD */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Profile Details */}
          <div className="rounded-xl border border-cyber-border bg-cyber-card/90 p-5 shadow-cyber-card space-y-4">
            <div className="border-b border-cyber-border/60 pb-3">
              <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-cyber-text flex items-center gap-2">
                <User className="w-4 h-4 text-cyber-cyan" />
                USER PROFILE
              </h3>
            </div>

            {profileMsg && (
              <div
                className={`p-2.5 rounded-lg text-xs font-mono ${
                  profileMsg.error
                    ? "bg-red-500/10 border border-red-500/30 text-red-400"
                    : "bg-emerald-500/10 border border-emerald-500/30 text-emerald-400"
                }`}
              >
                {profileMsg.text}
              </div>
            )}

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <Input
                label="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <Input
                label="Email Address"
                value={data?.user?.email || ""}
                disabled
                helperText="Email is locked to your account"
              />
              <Button type="submit" variant="primary" size="sm" isLoading={isPending}>
                Save Profile
              </Button>
            </form>
          </div>

          {/* Change Password */}
          <div className="rounded-xl border border-cyber-border bg-cyber-card/90 p-5 shadow-cyber-card space-y-4">
            <div className="border-b border-cyber-border/60 pb-3">
              <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-cyber-text flex items-center gap-2">
                <Lock className="w-4 h-4 text-cyber-cyan" />
                SECURITY & PASSWORD
              </h3>
            </div>

            {passwordMsg && (
              <div
                className={`p-2.5 rounded-lg text-xs font-mono ${
                  passwordMsg.error
                    ? "bg-red-500/10 border border-red-500/30 text-red-400"
                    : "bg-emerald-500/10 border border-emerald-500/30 text-emerald-400"
                }`}
              >
                {passwordMsg.text}
              </div>
            )}

            <form onSubmit={handleUpdatePassword} className="space-y-4">
              <Input
                type="password"
                label="Current Password"
                placeholder="••••••••"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
              <Input
                type="password"
                label="New Password"
                placeholder="•••••••• (6+ chars)"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
              <Button type="submit" variant="outline" size="sm" isLoading={isPending}>
                Update Password
              </Button>
            </form>
          </div>
        </div>

        {/* 4. ARC SETTINGS */}
        {arc && (
          <div className="rounded-xl border border-cyber-border bg-cyber-card/90 p-5 sm:p-6 shadow-cyber-card space-y-4">
            <div className="border-b border-cyber-border/60 pb-3">
              <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-cyber-text flex items-center gap-2">
                <Compass className="w-4 h-4 text-cyber-cyan" />
                ARC PROTOCOL PARAMETERS
              </h3>
              <p className="text-xs text-cyber-muted">
                Manage your active Winter Arc title and prime mission objective.
              </p>
            </div>

            {arcMsg && (
              <div
                className={`p-2.5 rounded-lg text-xs font-mono ${
                  arcMsg.error
                    ? "bg-red-500/10 border border-red-500/30 text-red-400"
                    : "bg-emerald-500/10 border border-emerald-500/30 text-emerald-400"
                }`}
              >
                {arcMsg.text}
              </div>
            )}

            <form onSubmit={handleUpdateArc} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Arc Title"
                  required
                  value={arcTitle}
                  onChange={(e) => setArcTitle(e.target.value)}
                />
                <div className="space-y-1 font-mono text-xs">
                  <label className="block font-medium uppercase tracking-wider text-cyber-muted">
                    Timeline Span
                  </label>
                  <div className="p-2.5 rounded-lg bg-cyber-surface border border-cyber-border text-cyber-text">
                    {startDateStr} &rarr; {endDateStr}
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-mono font-medium uppercase tracking-wider text-cyber-muted">
                  Prime Objective
                </label>
                <textarea
                  required
                  rows={2}
                  value={arcObjective}
                  onChange={(e) => setArcObjective(e.target.value)}
                  className="w-full rounded-lg bg-cyber-surface/90 border border-cyber-border p-3 text-xs text-cyber-text placeholder-cyber-muted/60 focus:outline-none focus:border-cyber-cyan"
                />
              </div>

              <Button type="submit" variant="primary" size="sm" isLoading={isPending}>
                Save Arc Parameters
              </Button>
            </form>
          </div>
        )}
      </div>
    </AppLayout>
  );
}


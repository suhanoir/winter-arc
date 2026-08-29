"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarCheck2,
  Compass,
  Target,
  BarChart3,
  BookOpenCheck,
  Settings,
  Menu,
  X,
  LogOut,
  Sparkles,
  Layers,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { logoutAction } from "@/actions/auth";

interface MobileNavProps {
  currentDay?: number;
  arcStatus?: string;
  userName?: string;
}

export function MobileNav({ currentDay = 1, arcStatus = "ACTIVE", userName }: MobileNavProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const pathname = usePathname();

  const mainTabs = [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "Today", href: "/today", icon: CalendarCheck2 },
    { label: "120-Day", href: "/arc", icon: Compass },
    { label: "Goals", href: "/goals", icon: Target },
    { label: "Progress", href: "/progress", icon: BarChart3 },
  ];

  const allDrawerTabs = [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "Today's Mission", href: "/today", icon: CalendarCheck2 },
    { label: "120-Day Arc Matrix", href: "/arc", icon: Compass },
    { label: "Goals & Milestones", href: "/goals", icon: Target },
    { label: "Daily Task Settings", href: "/tasks", icon: Layers },
    { label: "Progress & Analytics", href: "/progress", icon: BarChart3 },
    { label: "Weekly Review", href: "/review", icon: BookOpenCheck },
    { label: "Settings", href: "/settings", icon: Settings },
  ];

  return (
    <>
      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-40 flex items-center justify-between px-4 py-3 border-b border-cyber-border bg-cyber-card/95 backdrop-blur-md">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-cyber-cyan/10 border border-cyber-cyan/40 flex items-center justify-center text-cyber-cyan">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <div>
            <span className="font-mono text-xs font-black tracking-widest text-cyber-text">
              WINTER ARC
            </span>
            <span className="ml-2 text-[10px] font-mono text-cyber-cyan font-bold">
              DAY {String(currentDay).padStart(3, "0")}
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            onClick={() => setDrawerOpen(!drawerOpen)}
            className="p-2 rounded-lg border border-cyber-border bg-cyber-surface text-cyber-muted hover:text-cyber-cyan"
            aria-label="Open menu"
          >
            {drawerOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Slide-out Drawer */}
      {drawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative w-72 max-w-[80vw] h-full bg-cyber-card border-r border-cyber-border p-5 flex flex-col justify-between z-10">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-cyber-border/70">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-cyber-cyan/10 border border-cyber-cyan/40 flex items-center justify-center text-cyber-cyan">
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                  <span className="font-mono text-xs font-black tracking-widest text-cyber-text">
                    WINTER ARC
                  </span>
                </div>
                <button
                  onClick={() => setDrawerOpen(false)}
                  className="p-1 rounded-lg text-cyber-muted hover:text-cyber-cyan"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-4 p-3 rounded-lg bg-cyber-surface/90 border border-cyber-border">
                <div className="flex justify-between text-[11px] font-mono">
                  <span className="text-cyber-muted">ARC PROTOCOL</span>
                  <span className="text-cyber-cyan font-bold">DAY {currentDay} / 120</span>
                </div>
              </div>

              <nav className="mt-4 space-y-1">
                {allDrawerTabs.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setDrawerOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-mono font-medium tracking-wide transition-all ${
                        isActive
                          ? "bg-cyber-cyan/10 border border-cyber-cyan/40 text-cyber-cyan"
                          : "text-cyber-muted hover:text-cyber-text"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="pt-4 border-t border-cyber-border/70 space-y-2">
              {userName && (
                <div className="text-xs font-mono text-cyber-muted truncate">
                  User: <span className="text-cyber-text font-bold">{userName}</span>
                </div>
              )}
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-mono font-medium text-red-400 hover:bg-red-500/10"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Tab Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-cyber-card/95 backdrop-blur-md border-t border-cyber-border px-2 py-1.5 flex items-center justify-around">
        {mainTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = pathname === tab.href;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex flex-col items-center justify-center p-1.5 rounded-lg transition-colors ${
                isActive ? "text-cyber-cyan font-bold" : "text-cyber-muted hover:text-cyber-text"
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? "text-cyber-cyan" : ""}`} />
              <span className="text-[10px] font-mono tracking-tight mt-0.5">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </>
  );
}


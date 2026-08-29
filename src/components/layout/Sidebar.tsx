"use client";

import React from "react";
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
  LogOut,
  Sparkles,
  Layers,
} from "lucide-react";
import { logoutAction } from "@/actions/auth";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

interface SidebarProps {
  currentDay?: number;
  arcStatus?: string;
  userName?: string;
}

export function Sidebar({ currentDay = 1, arcStatus = "ACTIVE", userName }: SidebarProps) {
  const pathname = usePathname();

  const navItems = [
    {
      label: "Dashboard",
      href: "/dashboard",
      icon: LayoutDashboard,
      badge: null,
    },
    {
      label: "Today's Mission",
      href: "/today",
      icon: CalendarCheck2,
      badge: "LIVE",
    },
    {
      label: "120-Day Arc",
      href: "/arc",
      icon: Compass,
      badge: null,
    },
    {
      label: "Goals",
      href: "/goals",
      icon: Target,
      badge: null,
    },
    {
      label: "Tasks",
      href: "/tasks",
      icon: Layers,
      badge: null,
    },
    {
      label: "Progress & Analytics",
      href: "/progress",
      icon: BarChart3,
      badge: null,
    },
    {
      label: "Weekly Review",
      href: "/review",
      icon: BookOpenCheck,
      badge: null,
    },
  ];

  return (
    <aside className="hidden lg:flex flex-col w-64 border-r border-cyber-border bg-cyber-card/95 backdrop-blur-md h-screen sticky top-0 z-40 select-none">
      {/* Brand Header */}
      <div className="p-5 border-b border-cyber-border/70 flex items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-cyber-cyan/10 border border-cyber-cyan/40 flex items-center justify-center text-cyber-cyan group-hover:shadow-cyan-glow-sm transition-all">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h1 className="font-mono text-sm font-black tracking-widest text-cyber-text group-hover:text-cyber-cyan transition-colors">
              WINTER ARC
            </h1>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-cyber-cyan animate-pulse" />
              <span className="text-[10px] font-mono text-cyber-muted tracking-wider uppercase">
                {arcStatus}
              </span>
            </div>
          </div>
        </Link>
        <ThemeToggle />
      </div>

      {/* Day Tracker Pill */}
      <div className="p-4 border-b border-cyber-border/40">
        <div className="rounded-lg bg-cyber-surface/90 border border-cyber-border/80 p-3">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-cyber-muted uppercase tracking-wider">Protocol</span>
            <span className="text-cyber-cyan font-bold tracking-wider">
              DAY {String(currentDay).padStart(3, "0")} / 120
            </span>
          </div>
          <div className="w-full bg-cyber-surfaceLight/80 h-1.5 rounded-full mt-2 overflow-hidden border border-cyber-border/40">
            <div
              className="h-full bg-cyber-cyan rounded-full shadow-cyan-glow-sm transition-all duration-500"
              style={{ width: `${Math.min(Math.round((currentDay / 120) * 100), 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className="text-[10px] font-mono font-semibold uppercase tracking-widest text-cyber-muted/80 px-3 mb-2">
          Navigation
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-mono font-medium tracking-wide transition-all group ${
                isActive
                  ? "bg-cyber-cyan/10 border border-cyber-cyan/40 text-cyber-cyan shadow-cyan-glow-sm"
                  : "text-cyber-muted hover:text-cyber-text hover:bg-cyber-surface/60 border border-transparent"
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={`w-4 h-4 transition-colors ${
                    isActive ? "text-cyber-cyan" : "text-cyber-muted group-hover:text-cyber-cyan"
                  }`}
                />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-cyber-cyan/20 text-cyber-cyan border border-cyber-cyan/40">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom User / Settings / Logout */}
      <div className="p-3 border-t border-cyber-border/70 space-y-1">
        {userName && (
          <div className="px-3 py-1.5 text-xs font-mono text-cyber-muted truncate">
            <span className="text-cyber-muted/60 uppercase">User: </span>
            <span className="text-cyber-text font-bold">{userName}</span>
          </div>
        )}
        <Link
          href="/settings"
          className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-mono font-medium tracking-wide transition-all ${
            pathname === "/settings"
              ? "bg-cyber-cyan/10 border border-cyber-cyan/40 text-cyber-cyan"
              : "text-cyber-muted hover:text-cyber-text hover:bg-cyber-surface/60 border border-transparent"
          }`}
        >
          <Settings className="w-4 h-4 text-cyber-muted" />
          <span>Settings</span>
        </Link>
        <form action={logoutAction}>
          <button
            type="submit"
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-mono font-medium tracking-wide text-red-400/80 hover:text-red-400 hover:bg-red-500/10 transition-all border border-transparent hover:border-red-500/30"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </form>
      </div>
    </aside>
  );
}


"use client";

import React from "react";
import { useTheme } from "./ThemeProvider";
import { Sun, Moon } from "lucide-react";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      type="button"
      aria-label="Toggle theme"
      className={`relative inline-flex items-center justify-center p-2 rounded-lg border border-[#1E2638] dark:border-[#1E2638] light:border-slate-300 bg-[#121620]/80 dark:bg-[#121620]/80 light:bg-white text-cyber-muted hover:text-cyber-cyan hover:border-cyber-cyan/50 transition-all duration-200 ${className}`}
    >
      {theme === "dark" ? (
        <Sun className="w-4 h-4 text-amber-400 hover:rotate-45 transition-transform" />
      ) : (
        <Moon className="w-4 h-4 text-indigo-600" />
      )}
    </button>
  );
}


import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export interface ProgressBarProps {
  value: number; // 0 to 100
  max?: number;
  variant?: "cyan" | "purple" | "gradient" | "success";
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
  label?: string;
  className?: string;
}

export function ProgressBar({
  value,
  max = 100,
  variant = "cyan",
  size = "md",
  showLabel = false,
  label,
  className,
}: ProgressBarProps) {
  const percentage = Math.min(Math.max(Math.round((value / max) * 100), 0), 100);

  const variantStyles = {
    cyan: "bg-cyber-cyan shadow-cyan-glow-sm",
    purple: "bg-cyber-purple shadow-purple-glow-sm",
    gradient: "bg-gradient-to-r from-cyber-cyan via-cyber-purple to-cyber-pink shadow-cyan-glow-sm",
    success: "bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.3)]",
  };

  const sizeStyles = {
    sm: "h-1.5",
    md: "h-2.5",
    lg: "h-4",
  };

  return (
    <div className={twMerge("w-full space-y-1.5", className)}>
      {(showLabel || label) && (
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-cyber-muted uppercase tracking-wider">{label}</span>
          <span className="text-cyber-cyan font-bold">{percentage}%</span>
        </div>
      )}
      <div
        className={twMerge(
          "w-full bg-cyber-surfaceLight/80 rounded-full overflow-hidden border border-cyber-border/50",
          sizeStyles[size]
        )}
      >
        <div
          className={twMerge(
            "h-full transition-all duration-500 ease-out rounded-full",
            variantStyles[variant]
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}


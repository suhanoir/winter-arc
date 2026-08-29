import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export interface StatCardProps {
  label: string;
  value: string | number;
  subValue?: string;
  icon?: React.ReactNode;
  variant?: "default" | "cyan" | "purple" | "emerald";
  trend?: {
    value: string;
    isPositive?: boolean;
  };
  className?: string;
}

export function StatCard({
  label,
  value,
  subValue,
  icon,
  variant = "default",
  trend,
  className,
}: StatCardProps) {
  const variantStyles = {
    default: "border-cyber-border/70 hover:border-cyber-border",
    cyan: "border-cyber-cyan/30 hover:border-cyber-cyan/60 hover:shadow-cyan-glow-sm",
    purple: "border-cyber-purple/30 hover:border-cyber-purple/60 hover:shadow-purple-glow-sm",
    emerald: "border-emerald-500/30 hover:border-emerald-500/60",
  };

  return (
    <div
      className={twMerge(
        clsx(
          "relative overflow-hidden rounded-xl border bg-cyber-card/90 p-4 transition-all duration-300",
          variantStyles[variant],
          className
        )
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-mono font-medium uppercase tracking-widest text-cyber-muted">
          {label}
        </span>
        {icon && <div className="text-cyber-cyan">{icon}</div>}
      </div>

      <div className="mt-2 flex items-baseline gap-2">
        <span className="text-2xl sm:text-3xl font-mono font-black tracking-tight text-cyber-text">
          {value}
        </span>
        {subValue && (
          <span className="text-xs font-mono text-cyber-muted">{subValue}</span>
        )}
      </div>

      {trend && (
        <div className="mt-2 flex items-center gap-1.5 text-xs font-mono">
          <span
            className={
              trend.isPositive ? "text-emerald-400 font-bold" : "text-amber-400 font-bold"
            }
          >
            {trend.value}
          </span>
        </div>
      )}
    </div>
  );
}


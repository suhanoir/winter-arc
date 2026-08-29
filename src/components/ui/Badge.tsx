import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "cyan" | "purple" | "green" | "yellow" | "red" | "muted";
  size?: "sm" | "md";
}

export function Badge({
  className,
  children,
  variant = "cyan",
  size = "sm",
  ...props
}: BadgeProps) {
  const variantStyles = {
    cyan: "bg-cyber-cyan/10 border-cyber-cyan/30 text-cyber-cyan",
    purple: "bg-cyber-purple/10 border-cyber-purple/30 text-cyber-purple",
    green: "bg-emerald-500/10 border-emerald-500/30 text-emerald-400",
    yellow: "bg-amber-500/10 border-amber-500/30 text-amber-400",
    red: "bg-red-500/10 border-red-500/30 text-red-400",
    muted: "bg-cyber-border/40 border-cyber-border text-cyber-muted",
  };

  const sizeStyles = {
    sm: "text-[10px] px-2 py-0.5",
    md: "text-xs px-2.5 py-1",
  };

  return (
    <span
      className={twMerge(
        clsx(
          "inline-flex items-center font-mono font-semibold uppercase tracking-wider rounded-md border",
          variantStyles[variant],
          sizeStyles[size],
          className
        )
      )}
      {...props}
    >
      {children}
    </span>
  );
}


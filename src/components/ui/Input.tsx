import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, helperText, leftIcon, rightIcon, id, ...props }, ref) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-xs font-mono font-medium uppercase tracking-wider text-cyber-muted"
          >
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {leftIcon && (
            <div className="absolute left-3 flex items-center pointer-events-none text-cyber-muted">
              {leftIcon}
            </div>
          )}
          <input
            id={inputId}
            ref={ref}
            className={twMerge(
              clsx(
                "w-full rounded-lg bg-cyber-surface/90 border border-cyber-border px-3.5 py-2.5 text-sm text-cyber-text placeholder-cyber-muted/60 transition-all duration-200 focus:outline-none focus:border-cyber-cyan focus:ring-1 focus:ring-cyber-cyan/50",
                leftIcon && "pl-10",
                rightIcon && "pr-10",
                error && "border-red-500/80 focus:border-red-500 focus:ring-red-500/30",
                className
              )
            )}
            {...props}
          />
          {rightIcon && (
            <div className="absolute right-3 flex items-center text-cyber-muted">
              {rightIcon}
            </div>
          )}
        </div>
        {error ? (
          <p className="text-xs text-red-400 font-mono tracking-tight">{error}</p>
        ) : helperText ? (
          <p className="text-xs text-cyber-muted font-mono">{helperText}</p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = "Input";


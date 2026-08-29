"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { registerAction, quickDemoLogin } from "@/actions/auth";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Sparkles, Lock, Mail, User, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [isDemoPending, startDemoTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      const res = await registerAction(null, formData);
      if (res?.error) {
        setError(res.error);
      }
    });
  };

  const handleDemoLogin = () => {
    setError(null);
    startDemoTransition(async () => {
      const res = await quickDemoLogin();
      if (res?.error) {
        setError(res.error);
      }
    });
  };

  return (
    <div className="min-h-screen bg-cyber-bg cyber-grid flex flex-col justify-between p-4 sm:p-6 relative">
      <div className="flex items-center justify-between max-w-md w-full mx-auto">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-cyber-cyan/10 border border-cyber-cyan/40 flex items-center justify-center text-cyber-cyan">
            <Sparkles className="w-4 h-4" />
          </div>
          <span className="font-mono text-xs font-black tracking-widest text-cyber-text">
            WINTER ARC
          </span>
        </Link>
        <ThemeToggle />
      </div>

      <div className="max-w-md w-full mx-auto my-auto">
        <div className="rounded-2xl border border-cyber-border bg-cyber-card/95 p-6 sm:p-8 shadow-cyber-card backdrop-blur-md">
          <div className="text-center space-y-1 mb-6">
            <h2 className="text-xl font-mono font-black uppercase tracking-wider text-cyber-text">
              START YOUR ARC
            </h2>
            <p className="text-xs font-mono text-cyber-muted">
              120 Days. Build discipline. No zero days.
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              name="name"
              type="text"
              label="Full Name"
              placeholder="Alex"
              required
              leftIcon={<User className="w-4 h-4" />}
            />

            <Input
              name="email"
              type="email"
              label="Email Address"
              placeholder="alex@winterarc.com"
              required
              leftIcon={<Mail className="w-4 h-4" />}
            />

            <Input
              name="password"
              type={showPassword ? "text" : "password"}
              label="Password"
              placeholder="••••••••"
              required
              leftIcon={<Lock className="w-4 h-4" />}
              rightIcon={
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="focus:outline-none hover:text-cyber-cyan"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              }
            />

            <Input
              name="confirmPassword"
              type={showPassword ? "text" : "password"}
              label="Confirm Password"
              placeholder="••••••••"
              required
              leftIcon={<Lock className="w-4 h-4" />}
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full mt-2"
              isLoading={isPending}
            >
              CREATE WINTER ARC
            </Button>
          </form>

          {/* Quick Demo Option */}
          <div className="mt-6 pt-6 border-t border-cyber-border/60">
            <Button
              type="button"
              variant="outline"
              size="md"
              className="w-full text-xs text-cyber-cyan border-cyber-cyan/30 hover:border-cyber-cyan"
              onClick={handleDemoLogin}
              isLoading={isDemoPending}
            >
              <ShieldCheck className="w-4 h-4 mr-2" />
              OR TRY LIVE DEMO ACCOUNT
            </Button>
          </div>

          <div className="mt-6 text-center text-xs font-mono text-cyber-muted">
            Already have an active journey?{" "}
            <Link
              href="/login"
              className="text-cyber-cyan font-bold hover:underline"
            >
              Login here
            </Link>
          </div>
        </div>
      </div>

      <div className="text-center text-[10px] font-mono text-cyber-muted/60">
        WINTER ARC &bull; 120-DAY TRANSFORMATION SYSTEM
      </div>
    </div>
  );
}


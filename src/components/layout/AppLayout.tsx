import React from "react";
import { Sidebar } from "./Sidebar";
import { MobileNav } from "./MobileNav";

interface AppLayoutProps {
  children: React.ReactNode;
  currentDay?: number;
  arcStatus?: string;
  userName?: string;
}

export function AppLayout({
  children,
  currentDay = 1,
  arcStatus = "ACTIVE",
  userName,
}: AppLayoutProps) {
  return (
    <div className="min-h-screen bg-cyber-bg cyber-grid flex flex-col lg:flex-row">
      <Sidebar currentDay={currentDay} arcStatus={arcStatus} userName={userName} />
      <div className="flex-1 flex flex-col min-w-0 pb-20 lg:pb-8">
        <MobileNav currentDay={currentDay} arcStatus={arcStatus} userName={userName} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}


"use client";

import { ShieldAlert, Wrench } from "lucide-react";

interface MaintenanceBannerProps {
  active: boolean;
}

export function MaintenanceBanner({ active }: MaintenanceBannerProps) {
  if (!active) return null;

  return (
    <div
      role="alert"
      className="rounded-xl border border-amber-500/50 bg-amber-500/15 px-4 py-3 text-amber-900 shadow-[0_0_24px_rgba(245,158,11,0.12)] dark:bg-amber-500/10 dark:text-amber-200"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/20 text-amber-700 dark:text-amber-300">
            <ShieldAlert className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-semibold tracking-wide text-amber-900 dark:text-amber-200">
              MAINTENANCE LOCKOUT ACTIVE
            </p>
            <p className="text-xs text-amber-800/90 dark:text-amber-300/85">
              Motor interlock is engaged for servicing. Automated startup is inhibited until Maintenance Mode is disabled.
            </p>
          </div>
        </div>
        <span className="inline-flex w-fit items-center gap-1.5 rounded-md border border-amber-500/40 bg-amber-500/20 px-2.5 py-1 font-mono text-xs font-semibold text-amber-900 dark:border-amber-400/40 dark:text-amber-200">
          <Wrench className="h-3.5 w-3.5" />
          LOCKOUT ON
        </span>
      </div>
    </div>
  );
}

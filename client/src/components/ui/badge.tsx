import type { HTMLAttributes } from "react";

import { cn } from "@/lib/cn";

import type { DebateState } from "@/types/api";

const stateStyles: Record<DebateState, string> = {
  OPEN: "bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200",
  JOINING: "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200",
  DEBATING: "bg-violet-100 text-violet-900 dark:bg-violet-950 dark:text-violet-200",
  LOCKED: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
  JUDGING: "bg-indigo-100 text-indigo-900 dark:bg-indigo-950 dark:text-indigo-200",
  COMPLETED: "bg-zinc-200 text-zinc-900 dark:bg-zinc-700 dark:text-zinc-100",
  CANCELLED: "bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-200"
};

export function StateBadge({
  state,
  className
}: {
  state: DebateState;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold uppercase tracking-wide",
        stateStyles[state] ?? "bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200",
        className
      )}
    >
      {state}
    </span>
  );
}

export function Badge({
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium",
        "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
        className
      )}
      {...props}
    />
  );
}

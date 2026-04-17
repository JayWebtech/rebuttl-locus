import { cn } from "@/lib/cn";

import type { DebateState } from "@/types/api";

const ORDER: DebateState[] = [
  "OPEN",
  "JOINING",
  "DEBATING",
  "LOCKED",
  "JUDGING",
  "COMPLETED"
];

function normalizeState(s: DebateState): number {
  if (s === "CANCELLED") return -1;
  const i = ORDER.indexOf(s);
  if (i >= 0) return i;
  return 0;
}

export function DebateTimeline({ state }: { state: DebateState }) {
  const current = normalizeState(state);
  const cancelled = state === "CANCELLED";

  return (
    <div className="w-full overflow-x-auto pb-2">
      <ol className="flex min-w-[min(100%,720px)] items-center gap-0">
        {ORDER.map((step, idx) => {
          const done = !cancelled && current >= idx;
          const active = !cancelled && current === idx;
          return (
            <li key={step} className="flex flex-1 items-center">
              <div className="flex flex-col items-center gap-1.5">
                <span
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold",
                    done
                      ? "bg-[var(--accent)] text-white"
                      : "bg-zinc-200 text-zinc-500 dark:bg-zinc-700 dark:text-zinc-400",
                    active && "ring-2 ring-[var(--ring)] ring-offset-2 ring-offset-[var(--background)]"
                  )}
                  aria-current={active ? "step" : undefined}
                >
                  {idx + 1}
                </span>
                <span
                  className={cn(
                    "hidden text-[10px] font-semibold uppercase tracking-wider sm:block",
                    done ? "text-[var(--foreground)]" : "text-[var(--muted)]"
                  )}
                >
                  {step}
                </span>
              </div>
              {idx < ORDER.length - 1 ? (
                <div
                  className={cn(
                    "mx-1 h-0.5 min-w-[12px] flex-1 sm:mx-2",
                    !cancelled && current > idx
                      ? "bg-[var(--accent)]"
                      : "bg-zinc-200 dark:bg-zinc-700"
                  )}
                  aria-hidden
                />
              ) : null}
            </li>
          );
        })}
      </ol>
      {cancelled ? (
        <p className="mt-2 text-center text-sm font-medium text-red-600 dark:text-red-400">
          This debate was cancelled.
        </p>
      ) : null}
    </div>
  );
}

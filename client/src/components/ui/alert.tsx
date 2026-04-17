import type { HTMLAttributes } from "react";

import { cn } from "@/lib/cn";

type Tone = "info" | "success" | "warning" | "error";

const tones: Record<Tone, string> = {
  info: "border-sky-200 bg-sky-50 text-sky-950 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-100",
  success:
    "border-emerald-200 bg-emerald-50 text-emerald-950 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100",
  warning:
    "border-amber-200 bg-amber-50 text-amber-950 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100",
  error:
    "border-red-200 bg-red-50 text-red-950 dark:border-red-900 dark:bg-red-950/40 dark:text-red-100"
};

export function Alert({
  tone = "info",
  className,
  title,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement> & {
  tone?: Tone;
  title?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        "rounded-xl border px-4 py-3 text-sm",
        tones[tone],
        className
      )}
      {...props}
    >
      {title ? (
        <p className="font-semibold">{title}</p>
      ) : null}
      <div className={title ? "mt-1 opacity-95" : ""}>{children}</div>
    </div>
  );
}

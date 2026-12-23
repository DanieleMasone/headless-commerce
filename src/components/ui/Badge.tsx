import type { ReactNode } from "react";

import { cx } from "@/lib/format";

const badgeTones = {
  emerald:
    "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-700/70 dark:bg-emerald-950 dark:text-emerald-200",
  sky: "border-sky-200 bg-sky-50 text-sky-900 dark:border-sky-700/70 dark:bg-sky-950 dark:text-sky-200",
  amber:
    "border-amber-200 bg-amber-50 text-amber-950 dark:border-amber-700/70 dark:bg-amber-950 dark:text-amber-200",
} as const;

export interface BadgeProps {
  readonly children: ReactNode;
  readonly tone?: keyof typeof badgeTones;
}

export function Badge({ children, tone = "emerald" }: BadgeProps): ReactNode {
  return (
    <span
      className={cx(
        "inline-flex items-center rounded-md border px-2 py-1 text-xs font-semibold",
        badgeTones[tone],
      )}
    >
      {children}
    </span>
  );
}

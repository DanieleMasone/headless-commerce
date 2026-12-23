import type { ReactNode } from "react";

export interface InfoCardProps {
  readonly children: ReactNode;
  readonly title: string;
}

export function InfoCard({ children, title }: InfoCardProps): ReactNode {
  return (
    <article className="rounded-lg border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-950">
      <h3 className="text-base font-semibold text-stone-950 dark:text-white">{title}</h3>
      <p className="mt-3 text-sm leading-6 text-stone-600 dark:text-stone-300">{children}</p>
    </article>
  );
}

import type { ReactNode } from "react";

import { cx, formatPrice } from "@/lib/format";

export interface PriceProps {
  readonly amountCents: number;
  readonly className?: string;
  readonly compareAtCents?: number;
}

export function Price({ amountCents, className, compareAtCents }: PriceProps): ReactNode {
  const hasPreviousPrice = compareAtCents !== undefined;

  return (
    <span className={cx("inline-flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1", className)}>
      <span>
        {hasPreviousPrice ? <span className="sr-only">Prezzo attuale: </span> : null}
        {formatPrice(amountCents)}
      </span>
      {hasPreviousPrice ? (
        <span className="text-sm font-medium text-stone-600 dark:text-stone-400">
          <span className="sr-only">Prezzo precedente: </span>
          <del>{formatPrice(compareAtCents)}</del>
        </span>
      ) : null}
    </span>
  );
}

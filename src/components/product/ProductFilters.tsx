"use client";

import { useId, type ReactNode, type Ref } from "react";

import { Button } from "@/components/ui/Button";
import { formatPrice } from "@/lib/format";
import type { ProductFilterState, ProductSort } from "@/lib/products/filter-products";
import type { ProductCategory } from "@/types/product";

/**
 * Props for the controlled product filters panel.
 */
export interface ProductFiltersProps {
  /** Catalog categories rendered as quick filter buttons. */
  readonly categories: readonly ProductCategory[];
  /** Current filter state owned by the catalog container. */
  readonly filters: ProductFilterState;
  /** Upper price bound used by the range input and reset logic. */
  readonly maxPriceCents: number;
  /** Emits every client-side filter, search, and sort change. */
  readonly onChange: (filters: ProductFilterState) => void;
  /** Restores the catalog to its default filter state. */
  readonly onReset: () => void;
  /** Focus target when filters are reset from either reset control. */
  readonly searchRef?: Ref<HTMLInputElement>;
  /** Number of products visible after filtering. */
  readonly resultCount: number;
  /** Number of products available before filtering. */
  readonly totalCount: number;
}

const fieldClass =
  "mt-3 min-h-11 w-full rounded-md border border-stone-500 bg-white px-3 py-2 text-sm font-medium text-stone-950 dark:border-stone-400 dark:bg-stone-900 dark:text-white";

const sortOptions = [
  { label: "In evidenza", value: "featured" },
  { label: "Nome A-Z", value: "name-asc" },
  { label: "Prezzo crescente", value: "price-asc" },
  { label: "Prezzo decrescente", value: "price-desc" },
] as const satisfies readonly { label: string; value: ProductSort }[];

/**
 * Controlled, reload-free product filtering surface for the static catalog.
 */
export function ProductFilters({
  categories,
  filters,
  maxPriceCents,
  onChange,
  onReset,
  resultCount,
  searchRef,
  totalCount,
}: ProductFiltersProps): ReactNode {
  const id = useId();
  const resultLabel = resultCount === 1 ? "1 prodotto trovato" : `${resultCount} prodotti trovati`;
  const hasActiveFilters =
    filters.category !== "all" ||
    filters.maxPriceCents !== maxPriceCents ||
    filters.query.trim().length > 0 ||
    filters.sort !== "featured";

  return (
    <section
      aria-label="Filtri catalogo"
      className="grid gap-5 border-y border-stone-200 bg-white py-5 lg:grid-cols-[minmax(240px,1fr)_1fr_260px_220px] dark:border-stone-800 dark:bg-stone-950"
    >
      <label className="block" htmlFor={`${id}-search`}>
        <span className="text-sm font-semibold text-stone-950 dark:text-white">Cerca prodotti</span>
        <input
          ref={searchRef}
          className={`${fieldClass} placeholder:text-stone-600 dark:placeholder:text-stone-400`}
          id={`${id}-search`}
          onChange={(event) => onChange({ ...filters, query: event.currentTarget.value })}
          placeholder="Desk, audio, travel..."
          type="search"
          value={filters.query}
        />
      </label>

      <div>
        <span className="text-sm font-semibold text-stone-950 dark:text-white">Categoria</span>
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Filtra per categoria">
          <Button
            aria-pressed={filters.category === "all"}
            onClick={() => onChange({ ...filters, category: "all" })}
            size="sm"
            variant={filters.category === "all" ? "primary" : "secondary"}
          >
            Tutte
          </Button>
          {categories.map((category) => (
            <Button
              aria-pressed={filters.category === category}
              key={category}
              onClick={() => onChange({ ...filters, category })}
              size="sm"
              variant={filters.category === category ? "primary" : "secondary"}
            >
              {category}
            </Button>
          ))}
        </div>
      </div>

      <label className="block" htmlFor={`${id}-max-price`}>
        <span className="text-sm font-semibold text-stone-950 dark:text-white">
          Prezzo massimo <span aria-hidden="true">· {formatPrice(filters.maxPriceCents)}</span>
        </span>
        <input
          aria-valuetext={formatPrice(filters.maxPriceCents)}
          className="mt-3 h-11 w-full accent-emerald-700 dark:accent-emerald-400"
          id={`${id}-max-price`}
          max={maxPriceCents}
          min={0}
          onChange={(event) =>
            onChange({ ...filters, maxPriceCents: Number(event.currentTarget.value) })
          }
          step={100}
          type="range"
          value={filters.maxPriceCents}
        />
      </label>

      <label className="block" htmlFor={`${id}-sort`}>
        <span className="text-sm font-semibold text-stone-950 dark:text-white">Ordinamento</span>
        <select
          className={fieldClass}
          id={`${id}-sort`}
          onChange={(event) =>
            onChange({ ...filters, sort: event.currentTarget.value as ProductSort })
          }
          value={filters.sort}
        >
          {sortOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <div className="flex flex-col gap-2 lg:col-span-4 lg:flex-row lg:items-center lg:justify-between">
        <p role="status" className="text-sm text-stone-600 dark:text-stone-300">
          {resultLabel} su {totalCount} nel catalogo statico.
        </p>
        <Button disabled={!hasActiveFilters} onClick={onReset} size="sm" variant="ghost">
          Reimposta filtri
        </Button>
      </div>
    </section>
  );
}

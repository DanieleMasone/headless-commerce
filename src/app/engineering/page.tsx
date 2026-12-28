import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

import { Badge } from "@/components/ui/Badge";
import { actionClasses } from "@/components/ui/Button";
import { InfoCard } from "@/components/ui/InfoCard";
import { withBasePath } from "@/lib/routing";

import { githubRepositoryUrl, reportLinks } from "@/lib/project-links";

const engineeringLinks = [
  {
    href: `${githubRepositoryUrl}/actions/workflows/ci-pages.yml`,
    label: "GitHub Actions workflow",
  },
  {
    href: reportLinks.coverage,
    label: "Coverage report",
  },
  {
    href: reportLinks.docs,
    label: "TypeDoc docs",
  },
  {
    href: `${githubRepositoryUrl}#readme`,
    label: "README",
  },
] as const;

const qualityPillars = [
  {
    description:
      "La pipeline esegue format check, lint, typecheck, coverage, docs, build static export, report exposure, E2E e assert finali sull'output.",
    title: "CI/CD verificabile",
  },
  {
    description:
      "Le soglie Vitest sono bloccanti: statement 80%, branch 75%, function 80% e line 80%. Il report HTML viene pubblicato su GitHub Pages.",
    title: "Coverage gates",
  },
  {
    description:
      "I moduli di dominio sono documentati con TSDoc/JSDoc e TypeDoc genera una reference pubblica sotto /docs/.",
    title: "Documentazione tecnica",
  },
  {
    description:
      "Next.js esporta gli asset per GitHub Pages. Dopo il deploy, un job verifica le pagine e i report pubblici, lo stato 404 per un URL inesistente e il badge di coverage della build.",
    title: "GitHub Pages static export",
  },
  {
    description:
      "Il carrello usa un dialogo nativo con isolamento del contenuto sottostante. I test verificano il focus nel carrello, dopo il reset dei filtri e al termine del checkout.",
    title: "Accessibilità interattiva",
  },
  {
    description:
      "Playwright verifica i flussi del negozio, il reflow a 320 CSS px e stati rappresentativi con axe in entrambi i temi. Gli annunci effettivi richiedono una verifica con screen reader.",
    title: "E2E orientati al flusso",
  },
] as const;

const tradeOffs = [
  "Static export significa niente API routes, SSR runtime, Server Actions o segreti server-side.",
  "I dati prodotto sono locali per mantenere demo e CI deterministiche.",
  "Search, filtri, carrello e checkout mock restano client-side per rispettare GitHub Pages.",
  "Il checkout simula la forma di un'integrazione Stripe senza chiavi reali o chiamate backend.",
] as const;

export const metadata: Metadata = {
  alternates: { canonical: withBasePath("/engineering/") },
  description:
    "Quality dashboard for the Headless Commerce portfolio: CI/CD, coverage, TypeDoc, accessibility, static export trade-offs, and GitHub Pages constraints.",
  title: "Engineering Quality",
};

export default function EngineeringPage(): ReactNode {
  return (
    <>
      <section className="border-b border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-950">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase text-emerald-800 dark:text-emerald-300">
              Engineering Quality
            </p>
            <h1 className="mt-4 text-4xl font-semibold text-stone-950 sm:text-5xl dark:text-white">
              Qualità tecnica visibile, testabile e compatibile con GitHub Pages.
            </h1>
            <p className="mt-5 text-lg leading-8 text-stone-600 dark:text-stone-300">
              Questa pagina raccoglie le scelte tecniche che rendono il progetto più di una demo
              catalogo: export statico, report pubblici, test di flusso e accessibilità
              verificabile.
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            <Badge>Static Export</Badge>
            <Badge tone="sky">No Server Runtime</Badge>
            <Badge tone="amber">Coverage gated</Badge>
          </div>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link className={actionClasses()} href="/">
              Demo homepage
            </Link>
            {engineeringLinks.map((link) => (
              <a className={actionClasses("secondary")} href={link.href} key={link.href}>
                {link.label}
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-stone-100/70 dark:bg-stone-900/60" aria-labelledby="quality-pillars">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h2
              className="text-3xl font-semibold text-stone-950 dark:text-white"
              id="quality-pillars"
            >
              Quality gates che parlano del prodotto.
            </h2>
            <p className="mt-4 text-stone-600 dark:text-stone-300">
              La CI verifica la qualità del codice, i flussi del negozio e l’export per Pages.
              CodeQL analizza in parallelo il codice JavaScript e TypeScript e i workflow GitHub
              Actions. Durante la manutenzione, npm audit segnala le vulnerabilità note delle
              dipendenze.
            </p>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {qualityPillars.map((pillar) => (
              <InfoCard key={pillar.title} title={pillar.title}>
                {pillar.description}
              </InfoCard>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white dark:bg-stone-950" aria-labelledby="static-tradeoffs">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
          <div>
            <p className="text-sm font-semibold uppercase text-emerald-800 dark:text-emerald-300">
              Static Commerce Architecture
            </p>
            <h2
              className="mt-2 text-3xl font-semibold text-stone-950 dark:text-white"
              id="static-tradeoffs"
            >
              Trade-off dichiarati invece di nascosti.
            </h2>
            <p className="mt-4 text-stone-600 dark:text-stone-300">
              Il progetto privilegia una superficie frontend solida e pubblicabile su GitHub Pages,
              quindi alcune scelte sono intenzionalmente statiche.
            </p>
          </div>
          <ul className="grid gap-4">
            {tradeOffs.map((tradeOff) => (
              <li
                className="rounded-lg border border-stone-200 bg-stone-50 p-5 text-sm font-medium leading-6 text-stone-800 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-100"
                key={tradeOff}
              >
                {tradeOff}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

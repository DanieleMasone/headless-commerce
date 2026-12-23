import Link from "next/link";
import type { ReactNode } from "react";

import { actionClasses } from "@/components/ui/Button";

export default function NotFound(): ReactNode {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 text-center">
      <h1 className="text-3xl font-semibold">Pagina non trovata</h1>
      <Link className={`${actionClasses("secondary")} mt-6`} href="/">
        Torna al catalogo
      </Link>
    </section>
  );
}

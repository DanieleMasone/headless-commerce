"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { actionClasses, Button } from "@/components/ui/Button";
import { Price } from "@/components/ui/Price";
import { getCartLineTotal } from "@/lib/cart/cart-reducer";
import { useCart } from "@/lib/cart/cart-store";
import { cx, formatPrice } from "@/lib/format";
import {
  createMockStripeCheckoutSession,
  type MockCheckoutSession,
  type MockCheckoutStatus,
} from "@/lib/checkout/stripe-mock";

export function CheckoutClient(): ReactNode {
  const { clearCart, items, subtotalCents } = useCart();
  const [isLoading, setIsLoading] = useState(false);
  const [session, setSession] = useState<MockCheckoutSession | null>(null);
  const completed = session?.status === "success";

  const actionsRef = useRef<HTMLDivElement>(null);
  const outcomeRef = useRef<HTMLHeadingElement>(null);
  const [focusOutcome, setFocusOutcome] = useState(false);
  const outcomeTitle = completed ? "Checkout demo completato" : "Checkout demo fallito";

  useEffect(() => {
    if (session && focusOutcome) {
      outcomeRef.current?.focus();
    }
  }, [session, focusOutcome]);

  async function handleCheckout(
    forceResult: MockCheckoutStatus,
    trigger: HTMLButtonElement,
  ): Promise<void> {
    if (isLoading) {
      return;
    }

    trigger.focus({ preventScroll: true });
    setIsLoading(true);
    const nextSession = await createMockStripeCheckoutSession({
      forceResult,
      items,
      subtotalCents,
    });
    setFocusOutcome(actionsRef.current?.contains(document.activeElement) ?? false);
    setSession(nextSession);
    setIsLoading(false);

    if (nextSession.status === "success") {
      clearCart();
    }
  }

  if (items.length === 0 && !session) {
    return (
      <section className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center px-4 text-center">
        <h1 className="text-3xl font-semibold text-stone-950 dark:text-white">
          Il carrello è vuoto
        </h1>
        <p className="mt-4 text-stone-600 dark:text-stone-300">
          Il checkout demo parte solo da prodotti locali aggiunti al drawer carrello.
        </p>
        <Link className={`${actionClasses("secondary")} mt-6`} href="/">
          Torna al catalogo
        </Link>
      </section>
    );
  }

  return (
    <section
      className={cx(
        "mx-auto gap-8 px-4 py-12 sm:px-6 lg:px-8",
        completed ? "max-w-3xl" : "grid max-w-6xl lg:grid-cols-[1fr_380px]",
      )}
    >
      <div className="min-w-0">
        <p className="text-sm font-semibold uppercase text-emerald-800 dark:text-emerald-300">
          Checkout mock
        </p>
        <h1 className="mt-2 text-4xl font-semibold text-stone-950 dark:text-white">
          Sessione Stripe simulata
        </h1>
        <p className="mt-4 max-w-2xl text-stone-600 dark:text-stone-300">
          La pagina non invia dati a Stripe e non richiede chiavi private. La sessione viene
          generata nel browser per preservare la compatibilità con static export.
        </p>

        <p className="sr-only" role="status">
          {isLoading
            ? "Creazione sessione in corso."
            : session && !focusOutcome
              ? `${outcomeTitle}. ${session.message} Totale ${formatPrice(session.amountTotalCents)}.`
              : ""}
        </p>

        {session ? (
          <div className="mt-8 rounded-lg border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-950">
            <h2
              ref={outcomeRef}
              tabIndex={-1}
              aria-describedby="checkout-outcome-message"
              className="text-xl font-semibold text-stone-950 dark:text-white"
            >
              {outcomeTitle}
            </h2>
            <p className="mt-3 text-stone-600 dark:text-stone-300" id="checkout-outcome-message">
              {session.message}
            </p>
            <dl className="mt-5 grid gap-3 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                <dt className="text-stone-500 dark:text-stone-400">Session ID</dt>
                <dd className="font-mono wrap-anywhere text-stone-950 dark:text-white">
                  {session.sessionId}
                </dd>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                <dt className="text-stone-500 dark:text-stone-400">Totale</dt>
                <dd className="font-semibold text-stone-950 dark:text-white">
                  <Price amountCents={session.amountTotalCents} />
                </dd>
              </div>
            </dl>
            {completed ? (
              <Link className={`${actionClasses("secondary")} mt-6`} href="/">
                Torna al catalogo
              </Link>
            ) : null}
          </div>
        ) : null}
      </div>

      {!completed ? (
        <aside className="h-fit min-w-0 rounded-lg border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-950">
          <h2 className="text-lg font-semibold text-stone-950 dark:text-white">Riepilogo ordine</h2>
          <div className="mt-5 space-y-4">
            {items.map((item) => (
              <div
                className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 text-sm"
                key={item.product.slug}
              >
                <div>
                  <p className="font-semibold text-stone-950 dark:text-white">
                    {item.product.name}
                  </p>
                  <p className="text-stone-500 dark:text-stone-400">Quantità {item.quantity}</p>
                </div>
                <Price amountCents={getCartLineTotal(item)} className="font-semibold" />
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-stone-200 pt-5 text-base font-semibold dark:border-stone-800">
            <span>Totale</span>
            <Price amountCents={subtotalCents} />
          </div>
          <div ref={actionsRef} className="mt-6 space-y-3">
            <Button
              className="w-full"
              aria-disabled={isLoading || undefined}
              onClick={(event) => void handleCheckout("success", event.currentTarget)}
            >
              Paga in modalità demo
            </Button>
            <Button
              className="w-full"
              aria-disabled={isLoading || undefined}
              onClick={(event) => void handleCheckout("failure", event.currentTarget)}
              variant="secondary"
            >
              Simula errore
            </Button>
          </div>
          {isLoading ? (
            <p className="mt-3 text-sm text-stone-600 dark:text-stone-300" aria-hidden="true">
              Creazione sessione in corso.
            </p>
          ) : null}
        </aside>
      ) : null}
    </section>
  );
}

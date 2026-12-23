"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { CartLineItem } from "@/components/cart/CartLineItem";
import { actionClasses, Button } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Drawer";
import { Price } from "@/components/ui/Price";
import { formatPrice } from "@/lib/format";
import { useCart } from "@/lib/cart/cart-store";

/**
 * Public props for the cart drawer shell rendered from the app layout.
 */
export interface CartDrawerProps {
  readonly title?: string;
}

/**
 * Accessible cart drawer bound to the global cart context.
 */
export function CartDrawer({ title = "Carrello" }: CartDrawerProps): ReactNode {
  const {
    clearCart,
    closeCart,
    decrementItem,
    incrementItem,
    isOpen,
    itemCount,
    items,
    removeItem,
    subtotalCents,
  } = useCart();

  const hasItems = items.length > 0;
  const itemLabel = itemCount === 1 ? "1 articolo" : `${itemCount} articoli`;
  const statusMessage = hasItems
    ? `${itemLabel} nel carrello, subtotale ${formatPrice(subtotalCents)}.`
    : "Il carrello è vuoto.";

  return (
    <Drawer
      closeLabel="Chiudi carrello"
      count={itemCount}
      id="cart-drawer"
      footer={
        hasItems ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-base font-semibold text-stone-950 dark:text-white">
              <span>Subtotale</span>
              <Price amountCents={subtotalCents} />
            </div>
            <p className="text-sm text-stone-500 dark:text-stone-400">
              Checkout Stripe simulato: nessuna carta reale e nessuna chiamata server.
            </p>
            <Link className={`${actionClasses()} w-full`} href="/checkout" onClick={closeCart}>
              Vai al checkout
            </Link>
            <Button className="w-full" onClick={clearCart} variant="ghost">
              Svuota carrello
            </Button>
          </div>
        ) : null
      }
      isOpen={isOpen}
      onClose={closeCart}
      title={title}
    >
      <p role="status" className="sr-only">
        {statusMessage}
      </p>
      {hasItems ? (
        <div>
          {items.map((item) => (
            <CartLineItem
              item={item}
              key={item.product.slug}
              onDecrement={decrementItem}
              onIncrement={incrementItem}
              onRemove={removeItem}
            />
          ))}
        </div>
      ) : (
        <div className="flex min-h-64 flex-col items-center justify-center text-center">
          <h3 className="text-lg font-semibold text-stone-950 dark:text-white">
            Il carrello è vuoto
          </h3>
          <p className="mt-2 max-w-xs text-sm text-stone-500 dark:text-stone-400">
            Aggiungi un prodotto dal catalogo per provare il checkout demo. Nessun pagamento reale.
          </p>
          <Button className="mt-5" onClick={closeCart} variant="secondary">
            Continua lo shopping
          </Button>
        </div>
      )}
    </Drawer>
  );
}

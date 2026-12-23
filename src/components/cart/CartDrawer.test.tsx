import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { CartDrawer } from "@/components/cart/CartDrawer";
import { products } from "@/data/products";
import { CartProvider } from "@/lib/cart/cart-store";

describe("CartDrawer", () => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute("open", "");
    };
    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute("open");
    };
  });

  it.each(["Riduci quantità", "Rimuovi"])(
    "retains focus inside the drawer after %s removes the last line",
    (action) => {
      render(
        <CartProvider
          initialState={{ isOpen: true, items: [{ product: products[0], quantity: 1 }] }}
          persist={false}
        >
          <CartDrawer />
        </CartProvider>,
      );

      const control = screen.getByRole("button", { name: `${action} ${products[0].name}` });
      control.focus();
      fireEvent.click(control);

      expect(screen.getByRole("dialog", { name: "Carrello" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Chiudi carrello" })).toHaveFocus();
    },
  );

  it("renders line items, subtotal, and quantity controls", () => {
    render(
      <CartProvider
        initialState={{
          isOpen: true,
          items: [{ product: products[0], quantity: 1 }],
        }}
        persist={false}
      >
        <CartDrawer />
      </CartProvider>,
    );

    const dialog = screen.getByRole("dialog", { name: "Carrello" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(screen.getByText(products[0].name)).toBeInTheDocument();
    expect(screen.getByText(/1 articolo nel carrello/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: `Aumenta quantità ${products[0].name}` }));

    expect(within(dialog).getByRole("status")).toHaveTextContent(/2 articoli.*498,00/);
    expect(within(dialog).getAllByRole("status")).toHaveLength(1);
  });

  it("focuses the close control and closes with the Escape key", () => {
    render(
      <CartProvider initialState={{ isOpen: true, items: [] }} persist={false}>
        <CartDrawer />
      </CartProvider>,
    );

    const dialog = screen.getByRole("dialog");
    expect(screen.getByRole("button", { name: "Continua lo shopping" })).toBeInTheDocument();
    expect(within(dialog).getByRole("button", { name: "Chiudi carrello" })).toHaveFocus();

    fireEvent(dialog, new Event("cancel", { cancelable: true }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("closes when the overlay is clicked", () => {
    render(
      <CartProvider initialState={{ isOpen: true, items: [] }} persist={false}>
        <CartDrawer />
      </CartProvider>,
    );

    const dialog = screen.getByRole("dialog");
    fireEvent.pointerDown(dialog);
    fireEvent.click(dialog);

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("shows the empty state and close action", () => {
    render(
      <CartProvider initialState={{ isOpen: true, items: [] }} persist={false}>
        <CartDrawer />
      </CartProvider>,
    );

    expect(screen.getByText("Il carrello è vuoto")).toBeInTheDocument();
    expect(screen.getByText(/Aggiungi un prodotto dal catalogo/)).toBeInTheDocument();
    expect(screen.queryByText(/confrontare/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Continua lo shopping" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

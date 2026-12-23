"use client";

import { useEffect, useId, useRef, type KeyboardEvent, type ReactNode } from "react";

import { Button } from "@/components/ui/Button";

export interface DrawerProps {
  readonly children: ReactNode;
  readonly closeLabel: string;
  readonly footer?: ReactNode;
  readonly id: string;
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly title: string;
  readonly count?: number;
}

/**
 * Side drawer backed by a native modal dialog, which makes the page behind it inert.
 */
export function Drawer({
  children,
  closeLabel,
  footer,
  id,
  isOpen,
  onClose,
  title,
  count,
}: DrawerProps): ReactNode {
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const pointerStartedOnBackdrop = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!isOpen || !dialog) {
      return;
    }

    const invoker = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    closeButtonRef.current?.focus();
    document.body.style.overflow = "hidden";

    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
      if (invoker instanceof HTMLElement && invoker.isConnected && !invoker.matches(":disabled")) {
        invoker.focus();
      }
      if (document.activeElement === document.body) {
        document.querySelector<HTMLElement>("main")?.focus();
      }
    };
  }, [isOpen]);

  useEffect(() => {
    const focused = document.activeElement;
    if (isOpen && (!dialogRef.current?.contains(focused) || focused?.matches(":disabled"))) {
      closeButtonRef.current?.focus();
    }
  }, [children, footer, isOpen]);

  function wrapTabAtEdges(event: KeyboardEvent<HTMLDialogElement>): void {
    if (event.key !== "Tab") {
      return;
    }

    const stops = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>(
        "a[href], button, input, select, textarea, [tabindex]",
      ),
    ).filter(
      (element) =>
        element.tabIndex >= 0 &&
        !element.matches(":disabled") &&
        element.getClientRects().length > 0,
    );
    const first = stops[0];
    const last = stops.at(-1);
    if (
      first &&
      last &&
      (event.shiftKey ? document.activeElement === first : document.activeElement === last)
    ) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-modal={isOpen ? true : undefined}
      className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-md bg-white text-stone-950 shadow-2xl backdrop:bg-stone-950/55 dark:bg-stone-950 dark:text-white forced-colors:border"
      id={id}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (pointerStartedOnBackdrop.current && event.target === event.currentTarget) {
          onClose();
        }
      }}
      onKeyDown={wrapTabAtEdges}
      onPointerDown={(event) => {
        pointerStartedOnBackdrop.current = event.target === event.currentTarget;
      }}
    >
      {isOpen ? (
        <div className="flex h-full flex-col overflow-y-auto overscroll-contain">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 px-4 py-4 dark:border-stone-800">
            <h2 className="text-lg font-semibold" id={titleId}>
              {title}
              {count === undefined ? null : <span aria-hidden="true"> ({count})</span>}
            </h2>
            <Button
              ref={closeButtonRef}
              aria-label={closeLabel}
              onClick={onClose}
              size="sm"
              variant="ghost"
            >
              Chiudi
            </Button>
          </div>
          <div className="flex-1 px-4 py-5">{children}</div>
          {footer ? (
            <footer className="border-t border-stone-200 p-4 dark:border-stone-800">
              {footer}
            </footer>
          ) : null}
        </div>
      ) : null}
    </dialog>
  );
}

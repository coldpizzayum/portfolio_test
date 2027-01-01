"use client";

import { useRef, type MouseEvent, type ReactNode } from "react";
import { X } from "lucide-react";
import Button from "./Button";

/**
 * Underlined text link that opens `children` in a popup. Built on the native
 * <dialog>, which handles Esc, keeps keyboard focus inside and returns it to
 * the link on close. Children are rendered by the (server) parent.
 */
export default function PopupLink({ label, title, children }: { label: string; title: string; children: ReactNode }) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const open = () => {
    dialogRef.current?.showModal();
    dialogRef.current?.querySelector("[data-popup-body]")?.scrollTo(0, 0);
    document.body.style.overflow = "hidden";
  };
  const close = () => dialogRef.current?.close();
  // The dialog box has no padding, so a click on the element itself is a
  // click on the backdrop.
  const closeOnBackdrop = (event: MouseEvent) => {
    if (event.target === dialogRef.current) close();
  };

  return (
    <>
      <Button variant="links" className="text-body-sm" onClick={open}>
        {label}
      </Button>
      <dialog
        ref={dialogRef}
        aria-label={title}
        onClick={closeOnBackdrop}
        onClose={() => {
          document.body.style.overflow = "";
        }}
        className="popup m-auto w-[calc(100%-32px)] max-w-3xl overflow-hidden rounded-2xl bg-bg text-fg shadow-hover backdrop:bg-fg/80 backdrop:backdrop-blur-sm md:rounded-[20px]"
      >
        <div className="flex max-h-[85dvh] flex-col">
          <div className="flex items-center justify-between gap-4 border-b border-dashed border-fg-secondary px-card-compact py-4 md:px-card-compact-lg">
            <h2 className="font-sans text-h4 tracking-[-0.01em]">{title}</h2>
            <Button variant="secondary" square ariaLabel="Close" onClick={close} className="shrink-0">
              <X aria-hidden="true" className="h-5 w-5" />
            </Button>
          </div>
          <div data-popup-body className="overflow-y-auto overscroll-contain p-card-compact md:p-card-compact-lg">
            {children}
          </div>
        </div>
      </dialog>
    </>
  );
}

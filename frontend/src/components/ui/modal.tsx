"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
export function Modal({
  title,
  description,
  children,
  onClose,
  busy = false,
}: {
  title: string;
  description: string;
  children: ReactNode;
  onClose: () => void;
  busy?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog?.showModal();
    const frame = requestAnimationFrame(() =>
      dialog?.querySelector<HTMLInputElement>("input")?.focus(),
    );
    return () => {
      cancelAnimationFrame(frame);
      dialog?.close();
      document.body.style.overflow = overflow;
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="dialog-title"
      aria-describedby="dialog-description"
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && !busy) onClose();
      }}
    >
      <div className="modal-body">
        <button
          className="icon-button close"
          onClick={onClose}
          disabled={busy}
          aria-label="Close dialog"
        >
          <X size={22} />
        </button>
        <span className="eyebrow">LET’S MAKE IT HAPPEN</span>
        <h2 id="dialog-title">{title}</h2>
        <p id="dialog-description" className="muted">
          {description}
        </p>
        {children}
      </div>
    </dialog>
  );
}

import { useEffect, useRef, type ReactNode } from "react";
import { Close } from "./icons";

/** Native dialog: focus trap, Escape and backdrop close come for free. */
export function Sheet({
  label,
  onClose,
  className = "",
  children,
}: {
  label: string;
  onClose: () => void;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (el && !el.open) el.showModal();
    document.documentElement.classList.add("locked");
    return () => document.documentElement.classList.remove("locked");
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={label}
      className={`sheet ${className}`}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className="sheet-body">
        <button type="button" className="sheet-x" onClick={onClose} aria-label="Close">
          <Close />
        </button>
        {children}
      </div>
    </dialog>
  );
}

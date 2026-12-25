import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  label: string;
  onClose: () => void;
  children: ReactNode;
}

export default function Modal({ label, onClose, children }: ModalProps) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    const previousOverflow = document.body.style.overflow;
    const previousPadding = document.body.style.paddingRight;
    const previousFocus = document.activeElement;
    const initialWidth = document.documentElement.clientWidth;
    document.body.style.overflow = 'hidden';
    const widthChange = document.documentElement.clientWidth - initialWidth;
    if (widthChange > 0) {
      const padding = Number.parseFloat(getComputedStyle(document.body).paddingRight) || 0;
      document.body.style.paddingRight = `${padding + widthChange}px`;
    }
    if (!node.open) node.showModal();
    // Focus the first interactive control so keyboard users land inside.
    node.querySelector<HTMLElement>('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled])')?.focus({ preventScroll: true });
    return () => {
      if (node.open) node.close();
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPadding;
      if (previousFocus instanceof HTMLElement && document.contains(previousFocus)) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, []);

  function keepFocusInDialog(event: React.KeyboardEvent) {
    if (event.key !== 'Tab' || !dialog.current) return;
    const focusable = [...dialog.current.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    )].filter((element) => element.getClientRects().length > 0);
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if ((event.shiftKey && document.activeElement === first) || (!event.shiftKey && document.activeElement === last)) {
      event.preventDefault();
      (event.shiftKey ? last : first)?.focus();
    }
  }

  return (
    <dialog
      ref={dialog}
      className="fixed inset-0 z-[80] m-auto w-[min(94vw,560px)] max-h-[92dvh] rounded-[28px] border-0 bg-white p-0 shadow-lift backdrop:bg-ink/60 backdrop:backdrop-blur-sm"
      aria-label={label}
      onKeyDown={keepFocusInDialog}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div className="relative max-h-[92dvh] overflow-y-auto p-6 sm:p-8">
        <button
          type="button"
          className="absolute top-4 right-4 z-10 inline-flex size-10 items-center justify-center rounded-full bg-mist text-ink transition hover:bg-sky-soft"
          aria-label="Close dialog"
          onClick={onClose}
        >
          <X size={20} />
        </button>
        {children}
      </div>
    </dialog>
  );
}

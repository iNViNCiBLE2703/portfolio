import { X } from 'lucide-react';
import { type ReactNode, useEffect } from 'react';

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  titleId: string;
  eyebrow?: string;
  title: string;
  widthClass?: string;
  children: ReactNode;
}

export function Drawer({
  open,
  onClose,
  titleId,
  eyebrow,
  title,
  widthClass = 'max-w-2xl',
  children,
}: DrawerProps) {
  useEffect(() => {
    if (!open) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={onClose}
    >
      <div
        className={`w-full ${widthClass} h-full bg-[var(--bg)] border-l border-[var(--rule-strong)] flex flex-col animate-drawer-in overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 sm:px-8 py-5 border-b border-[var(--rule)] flex items-start justify-between gap-4 shrink-0">
          <div className="flex flex-col gap-1">
            {eyebrow && (
              <span className="font-mono text-xs text-[var(--accent)]">
                {eyebrow}
              </span>
            )}
            <h2
              id={titleId}
              className="font-display text-2xl font-semibold tracking-tight text-[var(--ink)]"
            >
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="gradient-glow-btn inline-flex items-center justify-center w-9 h-9 rounded-[10px] shrink-0"
          >
            <X className="w-4 h-4 text-[#00E5FF]" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-6">
          {children}
        </div>
      </div>
    </div>
  );
}

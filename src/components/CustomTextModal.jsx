import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, ClipboardList, X } from 'lucide-react';
import { CUSTOM_TEXT_MAX_LENGTH, cleanCustomText } from '../utils/generateText.js';

function getFocusableElements(container) {
  if (!container) return [];
  return Array.from(
    container.querySelectorAll(
      'button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  ).filter((el) => el.offsetParent !== null || el === document.activeElement);
}

export default function CustomTextModal({
  isOpen,
  initialText = '',
  onClose,
  onStart,
}) {
  const [draft, setDraft] = useState('');
  const panelRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    setDraft(initialText);

    const frame = requestAnimationFrame(() => {
      textareaRef.current?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [isOpen, initialText]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
        return;
      }

      if (e.key === 'Tab') {
        const focusable = getFocusableElements(panelRef.current);
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement;

        if (e.shiftKey) {
          if (active === first || !panelRef.current?.contains(active)) {
            e.preventDefault();
            last.focus();
          }
        } else if (active === last || !panelRef.current?.contains(active)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const cleaned = cleanCustomText(draft);
  const canStart = cleaned.trim().length > 0;
  const charCount = draft.length;
  const charLabel = `${charCount} ${charCount === 1 ? 'character' : 'characters'}`;

  const handleSubmit = () => {
    if (!canStart) return;
    onStart(cleaned);
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-modal-title"
      aria-describedby="custom-modal-desc"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-backdrop backdrop-blur-[4px] font-ui text-text"
    >
      <div
        ref={panelRef}
        className="w-full max-w-[640px] max-h-[calc(90vh/1.1)] overflow-y-auto rounded-[14px] border border-border bg-modal p-[24px] sm:p-[30px] shadow-2xl transition-colors duration-200"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-[6px] text-accent">
              <ClipboardList className="w-[13px] h-[13px] shrink-0" strokeWidth={1.9} aria-hidden="true" />
              <span className="text-[10px] font-bold uppercase tracking-[0.06em] leading-none">
                CUSTOM MODE
              </span>
            </div>

            <h2
              id="custom-modal-title"
              className="mt-[8px] font-display font-bold text-[21px] leading-[1.2] tracking-[-0.015em] text-text"
            >
              Practice your own text
            </h2>

            <p
              id="custom-modal-desc"
              className="mt-[6px] font-ui text-[12px] leading-[1.4] text-label"
            >
              Paste text or code to turn it into a typing drill.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-[30px] h-[30px] rounded-[7px] border border-border bg-control text-label hover:text-text hover:border-text/40 flex items-center justify-center shrink-0 transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <X className="w-[14px] h-[14px]" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        <div className="mt-[20px]">
          <div className="flex items-center justify-between gap-3">
            <label
              htmlFor="custom-text-input"
              className="font-ui text-[11px] font-medium text-text/90"
            >
              Custom text
            </label>
            <span className="font-ui text-[11px] text-label">
              Plain text or code
            </span>
          </div>

          <textarea
            ref={textareaRef}
            id="custom-text-input"
            value={draft}
            onChange={(e) => setDraft(e.target.value.slice(0, CUSTOM_TEXT_MAX_LENGTH))}
            maxLength={CUSTOM_TEXT_MAX_LENGTH}
            spellCheck={false}
            placeholder={'Start slowly and let your hands find their rhythm.\nMake each keystroke deliberate, then build speed.'}
            className="mt-[8px] w-full h-[210px] rounded-[8px] border border-border bg-card px-[14px] py-[12px] font-mono text-sm leading-[1.6] text-text placeholder:text-muted/70 resize-none focus:outline-none focus:border-accent transition-colors duration-200"
          />

          <div className="mt-[8px] flex items-center justify-between gap-3 text-[11px] font-ui text-label">
            <span>Line breaks are preserved.</span>
            <span className="tabular-nums">{charLabel}</span>
          </div>
        </div>

        <div className="mt-[20px] flex items-center justify-end gap-[8px]">
          <button
            type="button"
            onClick={onClose}
            className="h-[34px] px-[14px] rounded-[8px] border border-border bg-control font-ui text-[12px] font-medium text-text hover:border-text/40 transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={!canStart}
            className="h-[34px] px-[14px] rounded-[8px] bg-accent text-on-accent font-display font-bold text-[12px] inline-flex items-center gap-[6px] hover:opacity-90 transition-opacity duration-150 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-modal"
          >
            <span>Start Custom Drill</span>
            <ArrowRight className="w-[13px] h-[13px]" strokeWidth={2.25} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

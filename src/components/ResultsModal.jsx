import { useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, X } from 'lucide-react';
import { findMostConfusedPair, formatClock, formatKeyName } from '../utils/stats.js';
import WpmChart from './WpmChart.jsx';
import Heatmap from './Heatmap.jsx';

const MODE_LABELS = {
  'home-row': 'HOME ROW',
  'top-bottom': 'TOP/BOTTOM',
  words: 'WORDS',
  quotes: 'QUOTES',
  para: 'PARAGRAPHS',
  code: 'CODE',
  custom: 'CUSTOM',
  'weak-keys': 'WEAK KEYS',
  classic: 'CLASSIC DRILLS',
};

const WORD_SET_LABELS = {
  'home-row': 'HOME ROW',
  'top-bottom': 'TOP/BOTTOM',
  mixed: 'MIXED',
};

function formatBadge(mode, length, classicExerciseId = 1, wordSet = 'mixed') {
  const modeLabel = MODE_LABELS[mode] || mode.toUpperCase();
  if (mode === 'custom') return modeLabel;
  if (mode === 'classic') return `${modeLabel} / EX ${classicExerciseId}`;
  if (mode === 'words') {
    const setLabel = WORD_SET_LABELS[wordSet] || WORD_SET_LABELS.mixed;
    return `${modeLabel}: ${setLabel} / ${length.toUpperCase()}`;
  }
  if (mode === 'quotes') {
    if (length === 'single') return 'QUOTES / SINGLE';
    if (length === '5quotes') return 'QUOTES / 5 QUOTES';
    return `QUOTES / ${length.toUpperCase()}`;
  }
  if (mode === 'para') {
    if (length === '1para') return 'PARAGRAPHS / 1 PARA';
    if (length === '3paras') return 'PARAGRAPHS / 3 PARAS';
    return `PARAGRAPHS / ${length.toUpperCase()}`;
  }
  return `${modeLabel} / ${length.toUpperCase()}`;
}

export default function ResultsModal({
  isOpen,
  results,
  mode,
  length,
  classicExerciseId = 1,
  wordSet = 'mixed',
  savedSummary,
  onNextTest,
  onPracticeWeakKeys,
}) {
  const panelRef = useRef(null);
  const nextTestBtnRef = useRef(null);
  const weakKeysBtnRef = useRef(null);
  const closeBtnRef = useRef(null);
  const openedAtRef = useRef(0);
  const actionTriggeredRef = useRef(false);

  useEffect(() => {
    if (!isOpen) return;
    openedAtRef.current = performance.now();
    actionTriggeredRef.current = false;

    const frame = requestAnimationFrame(() => {
      panelRef.current?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const getOrderedFocusable = () =>
      [nextTestBtnRef.current, weakKeysBtnRef.current, closeBtnRef.current].filter(Boolean);

    const handleKeyDown = (e) => {
      const elapsedSinceOpen = performance.now() - openedAtRef.current;

      // Guard Enter and Space for 500ms after open so leftover typing can't trigger buttons
      if ((e.key === 'Enter' || e.key === ' ') && elapsedSinceOpen < 500) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        if (!actionTriggeredRef.current) {
          actionTriggeredRef.current = true;
          onNextTest();
        }
        return;
      }

      if (e.key === 'Enter') {
        if (e.repeat || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) {
          return;
        }
        const activeEl = document.activeElement;
        if (activeEl === weakKeysBtnRef.current || activeEl === closeBtnRef.current) {
          return;
        }
        e.preventDefault();
        e.stopPropagation();
        if (!actionTriggeredRef.current) {
          actionTriggeredRef.current = true;
          onNextTest();
        }
        return;
      }

      if (e.key === 'Tab') {
        const focusable = getOrderedFocusable();
        if (focusable.length === 0) return;
        e.preventDefault();
        e.stopPropagation();

        const currentIndex = focusable.indexOf(document.activeElement);
        let nextIndex;
        if (currentIndex === -1) {
          nextIndex = e.shiftKey ? focusable.length - 1 : 0;
        } else if (e.shiftKey) {
          nextIndex = (currentIndex - 1 + focusable.length) % focusable.length;
        } else {
          nextIndex = (currentIndex + 1) % focusable.length;
        }
        focusable[nextIndex].focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [isOpen, onNextTest]);

  const mostConfused = useMemo(
    () => (results ? findMostConfusedPair(results.mistakePairs) : null),
    [results]
  );

  if (!isOpen || !results) return null;

  const badge = formatBadge(mode, length, classicExerciseId, wordSet);
  const endedEarly = Boolean(results.endedEarly);
  const timeDisplay = formatClock(Math.round((results.elapsedMs ?? 0) / 1000));
  const bestWpm = savedSummary?.bestWpm ?? results.wpm;
  const isNewBest = !endedEarly && Boolean(savedSummary?.isNewBest);
  const streakCount = savedSummary?.displayStreak ?? 0;
  const streakLabel = `${streakCount} ${streakCount === 1 ? 'day' : 'days'}`;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="results-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-backdrop backdrop-blur-[4px] font-ui text-text"
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className="w-full max-w-[820px] max-h-[calc(90vh/1.1)] overflow-y-auto rounded-[14px] border border-border bg-modal p-[22px] sm:p-[28px] shadow-2xl focus:outline-none transition-colors duration-200"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <span
              className={`text-[10px] font-bold uppercase tracking-[0.06em] leading-none ${
                endedEarly ? 'text-error' : 'text-accent'
              }`}
            >
              {endedEarly ? 'SESSION STOPPED' : 'SESSION COMPLETE'}
            </span>
            <h2
              id="results-modal-title"
              className="mt-[4px] font-display font-bold text-[22px] leading-[1.2] tracking-[-0.015em] text-text"
            >
              Test results
            </h2>
          </div>

          <div className="flex items-center gap-[8px] flex-wrap justify-end shrink-0">
            {endedEarly && (
              <span className="badge-error">
                ENDED EARLY
              </span>
            )}
            <span className="inline-flex items-center h-[24px] px-[10px] rounded-[6px] border border-border bg-control font-ui text-[10px] font-bold uppercase tracking-[0.05em] text-label whitespace-nowrap">
              {badge}
            </span>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onNextTest}
              aria-label="Close results"
              className="w-[30px] h-[30px] rounded-[7px] border border-border bg-control text-label hover:text-text hover:border-text/40 flex items-center justify-center shrink-0 transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <X className="w-[14px] h-[14px]" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="mt-[18px] grid grid-cols-2 sm:grid-cols-5 gap-[10px]">
          <div className="rounded-[8px] border border-accent/60 bg-card p-[14px] flex flex-col transition-colors duration-200">
            <span className="text-[10px] font-medium uppercase tracking-[0.06em] text-label">
              WPM
            </span>
            <span className="mt-[5px] font-display font-bold text-[24px] leading-none tabular-nums text-accent">
              {results.wpm}
            </span>
            <span className="mt-[5px] text-[10px] text-label">speed</span>
          </div>

          <div className="rounded-[8px] border border-border bg-card p-[14px] flex flex-col transition-colors duration-200">
            <span className="text-[10px] font-medium uppercase tracking-[0.06em] text-label">
              ACCURACY
            </span>
            <span className="mt-[5px] font-display font-bold text-[24px] leading-none tabular-nums text-text">
              {results.accuracy}%
            </span>
            <span className="mt-[5px] text-[10px] text-label">of keystrokes</span>
          </div>

          <div className="rounded-[8px] border border-border bg-card p-[14px] flex flex-col transition-colors duration-200">
            <span className="text-[10px] font-medium uppercase tracking-[0.06em] text-label">
              RAW WPM
            </span>
            <span className="mt-[5px] font-display font-bold text-[24px] leading-none tabular-nums text-text">
              {results.rawWpm}
            </span>
            <span className="mt-[5px] text-[10px] text-label">before errors</span>
          </div>

          <div className="rounded-[8px] border border-border bg-card p-[14px] flex flex-col transition-colors duration-200">
            <span className="text-[10px] font-medium uppercase tracking-[0.06em] text-label">
              CHARACTERS
            </span>
            <span className="mt-[5px] font-display font-bold text-[22px] leading-none tabular-nums text-text whitespace-nowrap">
              {results.finalCorrect}
              <span className="text-label font-medium mx-[3px]">/</span>
              <span className="text-error">{results.wrongKeystrokes}</span>
            </span>
            <span className="mt-[5px] text-[10px] text-label">correct / wrong</span>
          </div>

          <div className="rounded-[8px] border border-border bg-card p-[14px] flex flex-col col-span-2 sm:col-span-1 transition-colors duration-200">
            <span className="text-[10px] font-medium uppercase tracking-[0.06em] text-label">
              TIME
            </span>
            <span className="mt-[5px] font-display font-bold text-[24px] leading-none tabular-nums text-text">
              {timeDisplay}
            </span>
            <span className="mt-[5px] text-[10px] text-label">test duration</span>
          </div>
        </div>

        <div className="mt-[14px] grid grid-cols-1 min-[700px]:grid-cols-2 gap-[12px]">
          <div className="rounded-[8px] border border-border bg-card p-[16px] flex flex-col justify-between transition-colors duration-200">
            <div className="flex items-center justify-between gap-2 mb-[10px]">
              <span className="text-[12px] font-medium text-text">
                Consistency
              </span>
              <span className="inline-flex items-center gap-[4px] text-[10.5px] text-label">
                <span aria-hidden="true" className="inline-block w-[6px] h-[6px] rounded-full bg-error" />
                Errors
              </span>
            </div>
            <WpmChart samples={results.samples} fallbackWpm={results.wpm} />
          </div>

          <div className="rounded-[8px] border border-border bg-card p-[16px] flex flex-col justify-between transition-colors duration-200">
            <span className="text-[12px] font-medium text-text mb-[10px]">
              Weak-key heatmap
            </span>
            <Heatmap weakKeys={results.weakKeys} />
          </div>
        </div>

        <div className="mt-[14px] rounded-[8px] border border-border bg-card px-[16px] py-[12px] flex flex-wrap items-center justify-between gap-2 text-[12px] transition-colors duration-200">
          <div className="text-label">
            {mostConfused ? (
              <>
                Most confused: typed{' '}
                <span className="font-mono font-medium text-error">
                  {formatKeyName(mostConfused.typed)}
                </span>{' '}
                instead of{' '}
                <span className="font-mono font-medium text-accent">
                  {formatKeyName(mostConfused.target)}
                </span>{' '}
                <span className="tabular-nums">({mostConfused.count}x)</span>
              </>
            ) : (
              <span className="text-correct font-medium">No mistakes. Clean run!</span>
            )}
          </div>

          <div className="inline-flex items-center gap-[8px] flex-wrap">
            <span className="inline-flex items-center h-[24px] px-[10px] rounded-[6px] border border-accent/30 bg-accent/10 text-[11px] font-medium text-accent tabular-nums">
              Best: {bestWpm} WPM &bull; Streak: {streakLabel}
            </span>
            {isNewBest && (
              <span className="inline-flex items-center h-[24px] px-[8px] rounded-[6px] border border-accent/40 bg-accent/15 text-[10px] font-bold uppercase tracking-[0.04em] text-accent">
                New best!
              </span>
            )}
          </div>
        </div>

        <div className="mt-[16px] flex flex-wrap items-center justify-end gap-[8px]">
          <button
            ref={nextTestBtnRef}
            type="button"
            onClick={onNextTest}
            className="h-[34px] px-[14px] rounded-[8px] border border-border bg-card font-ui text-[12px] font-medium text-text hover:border-text/40 transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            Next Test (Enter)
          </button>

          <button
            ref={weakKeysBtnRef}
            type="button"
            onClick={onPracticeWeakKeys}
            className="h-[34px] px-[14px] rounded-[8px] bg-accent text-on-accent font-display font-bold text-[12px] inline-flex items-center gap-[6px] hover:opacity-90 transition-opacity duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-modal"
          >
            <span>Practice Weak Keys</span>
            <ArrowRight className="w-[13px] h-[13px]" strokeWidth={2.25} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

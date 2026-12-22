import { useEffect, useMemo, useRef, useState } from 'react';
import { KEYBOARD_ROWS, mapCharToKey } from '../data/keyboard.js';
import Key from './Key.jsx';

const PANEL_WIDTH = 666;
const PANEL_HEIGHT = 205;
const FLASH_DURATION_MS = 150;

export default function VirtualKeyboard({
  expectedChar,
  hasStopError,
  status,
  lastKeystroke,
  showFingerGuide,
  onToggleFingerGuide,
  onRefocus,
  hidden = false,
}) {
  const wrapperRef = useRef(null);
  const flashTimerRef = useRef(null);

  const [scale, setScale] = useState(1);
  const [flash, setFlash] = useState(null); // { keyId, correct, id }

  // Responsive proportional scaling below 780px viewport width (or narrower than 666px container)
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    const updateScale = (width) => {
      if (width > 0 && (window.innerWidth < 780 || width < PANEL_WIDTH)) {
        const clamped = Math.min(width, PANEL_WIDTH);
        setScale(clamped / PANEL_WIDTH);
      } else {
        setScale(1);
      }
    };

    const handleResize = () => updateScale(el.clientWidth);
    handleResize();
    window.addEventListener('resize', handleResize);

    let observer = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver((entries) => {
        for (const entry of entries) {
          updateScale(entry.contentRect.width);
        }
      });
      observer.observe(el);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      if (observer) observer.disconnect();
    };
  }, []);

  // Flash the actually typed key for 150ms on every keystroke (including repeats)
  useEffect(() => {
    if (!lastKeystroke) return;
    const mapped = mapCharToKey(lastKeystroke.char).main;
    if (!mapped) return;

    setFlash({
      keyId: mapped,
      correct: lastKeystroke.correct,
      id: lastKeystroke.id,
    });

    if (flashTimerRef.current !== null) {
      clearTimeout(flashTimerRef.current);
    }
    flashTimerRef.current = setTimeout(() => {
      setFlash(null);
      flashTimerRef.current = null;
    }, FLASH_DURATION_MS);
  }, [lastKeystroke]);

  useEffect(() => {
    return () => {
      if (flashTimerRef.current !== null) {
        clearTimeout(flashTimerRef.current);
      }
    };
  }, []);

  const { nextMain, nextShift } = useMemo(() => {
    if (status === 'finished') {
      return { nextMain: null, nextShift: null };
    }
    if (hasStopError) {
      return { nextMain: 'Backspace', nextShift: null };
    }
    const resolved = mapCharToKey(expectedChar);
    return { nextMain: resolved.main, nextShift: resolved.shift };
  }, [expectedChar, hasStopError, status]);

  const handleToggle = () => {
    onToggleFingerGuide();
    onRefocus?.();
  };

  return (
    <section
      aria-label="Virtual keyboard"
      aria-hidden={hidden || undefined}
      inert={hidden || undefined}
      className={`w-full max-w-[666px] mx-auto flex flex-col transition-opacity duration-200 ${
        hidden ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="w-full flex items-center justify-between gap-3 mb-[6px]">
        <span className="font-ui text-[11px] font-medium tracking-[0.04em] text-label select-none whitespace-nowrap transition-colors duration-200">
          VIRTUAL KEYBOARD <span className="mx-1 text-border">|</span> ANSI &bull; US
        </span>

        <div className="flex items-center gap-[8px] shrink-0">
          <span
            id="finger-guide-label"
            className="font-ui text-[11px] font-medium text-label select-none whitespace-nowrap transition-colors duration-200"
          >
            Show Finger Guide
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={showFingerGuide}
            aria-labelledby="finger-guide-label"
            onMouseDown={(e) => e.preventDefault()}
            onClick={handleToggle}
            className={`relative inline-flex items-center w-[30px] h-[16px] rounded-full border transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-1 focus-visible:ring-offset-bg ${
              showFingerGuide
                ? 'bg-accent/25 border-accent/60'
                : 'bg-control border-border'
            }`}
          >
            <span
              aria-hidden="true"
              className={`inline-block w-[11px] h-[11px] rounded-full transition-transform duration-150 ${
                showFingerGuide
                  ? 'translate-x-[15px] bg-accent'
                  : 'translate-x-[2px] bg-muted'
              }`}
            />
          </button>
        </div>
      </div>

      <div
        ref={wrapperRef}
        className="w-full overflow-hidden"
        style={{ height: `${Math.ceil(PANEL_HEIGHT * scale)}px` }}
      >
        <div
          style={{
            width: `${PANEL_WIDTH}px`,
            height: `${PANEL_HEIGHT}px`,
            transform: scale < 1 ? `scale(${scale})` : undefined,
            transformOrigin: 'top left',
          }}
          className="px-[13px] py-[11.25px] rounded-[10px] border border-border bg-surface flex flex-col gap-[4.5px] transition-colors duration-200"
        >
          {KEYBOARD_ROWS.map((row, rowIndex) => (
            <div key={rowIndex} className="w-full flex items-center gap-[4.5px]">
              {row.map((keyDef) => {
                const isNext = keyDef.id === nextMain || keyDef.id === nextShift;
                const isFlashing = flash !== null && flash.keyId === keyDef.id;

                return (
                  <Key
                    key={keyDef.id}
                    keyDef={keyDef}
                    isNext={isNext}
                    flashType={isFlashing ? (flash.correct ? 'correct' : 'error') : null}
                    flashId={isFlashing ? flash.id : 0}
                    showFingerGuide={showFingerGuide}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

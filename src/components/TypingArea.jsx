import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

function buildTokens(targetText) {
  const tokens = [];
  let i = 0;
  const len = targetText.length;

  while (i < len) {
    const ch = targetText[i];

    if (ch === '\n') {
      tokens.push({ type: 'word', start: i, chars: ['\n'], hasNewline: true });
      i += 1;
      continue;
    }

    const chars = [];
    const start = i;
    let hasNewline = false;
    while (i < len && targetText[i] !== ' ' && targetText[i] !== '\n') {
      chars.push(targetText[i]);
      i += 1;
    }
    // Attach trailing space or newline to word so lines never start with an orphan separator
    if (i < len && targetText[i] === ' ') {
      chars.push(' ');
      i += 1;
    } else if (i < len && targetText[i] === '\n') {
      chars.push('\n');
      hasNewline = true;
      i += 1;
    }

    tokens.push({ type: 'word', start, chars, hasNewline });
  }

  return tokens;
}

function getDisplayChar(expected, typed) {
  if (typed !== undefined) {
    if (typed === ' ' && typed !== expected) return '␣';
    if (typed === '\n') return '↵';
    if (typed === ' ') return '\u00A0';
    return typed;
  }
  if (expected === '\n') return '↵';
  if (expected === ' ') return '\u00A0';
  return expected;
}

function getOffsetRelativeTo(el, ancestor) {
  let left = 0;
  let top = 0;
  let node = el;
  while (node && node !== ancestor) {
    left += node.offsetLeft;
    top += node.offsetTop;
    node = node.offsetParent;
  }
  return { left, top };
}

export default function TypingArea({
  textareaRef,
  targetText,
  userInput,
  status,
  isFocused,
  caretIndex,
  author = null,
  hint = null,
  paused = false,
  zen = false,
  focusInput,
  keepCursorAtEnd,
  onInputChange,
  onKeyDown,
  onFocus,
  onBlur,
}) {
  const viewportRef = useRef(null);
  const contentRef = useRef(null);

  const [caretPos, setCaretPos] = useState({ x: 0, y: 0, height: 32, ready: false });
  const [scrollOffset, setScrollOffset] = useState(0);

  const tokens = useMemo(() => buildTokens(targetText), [targetText]);

  const measureCaret = useCallback(() => {
    const contentEl = contentRef.current;
    const viewportEl = viewportRef.current;
    if (!contentEl || !targetText.length) return;

    const computedLineHeight = parseFloat(getComputedStyle(contentEl).lineHeight) || 46;
    const isAtEnd = caretIndex >= targetText.length;
    const queryIdx = isAtEnd ? targetText.length - 1 : caretIndex;
    const charEl = contentEl.querySelector(`[data-char-index="${queryIdx}"]`);
    if (!charEl) return;

    // Measure with offsetLeft/offsetTop/offsetHeight relative to contentEl
    // so CSS zoom (#root { zoom: 1.1 }) never double-scales caret or scroll offsets.
    const { left, top } = getOffsetRelativeTo(charEl, contentEl);
    const rawX = isAtEnd ? left + charEl.offsetWidth : left;
    const rawY = top;
    const charHeight = charEl.offsetHeight || computedLineHeight;
    const caretHeight = Math.round(charHeight * 0.7);
    const centeredY = rawY + (charHeight - caretHeight) / 2;

    setCaretPos({ x: rawX, y: centeredY, height: caretHeight, ready: true });

    const viewportHeight = viewportEl?.offsetHeight || computedLineHeight * 3;
    const visibleLines = Math.max(3, Math.floor(viewportHeight / computedLineHeight));
    const anchorLine = Math.max(1, Math.floor(visibleLines / 2));

    const lineIndex = Math.round(rawY / computedLineHeight);
    const nextScroll =
      lineIndex <= anchorLine ? 0 : (lineIndex - anchorLine) * computedLineHeight;
    setScrollOffset(nextScroll);
  }, [caretIndex, targetText, zen]);

  useLayoutEffect(() => {
    measureCaret();
  }, [measureCaret, userInput, zen]);

  useEffect(() => {
    let active = true;
    const handleResize = () => {
      if (active) measureCaret();
    };

    // Re-measure after Focus mode layout change settles
    const frame = requestAnimationFrame(() => {
      if (active) measureCaret();
    });

    window.addEventListener('resize', handleResize);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (active) measureCaret();
      });
    }

    let observer = null;
    if (typeof ResizeObserver !== 'undefined' && viewportRef.current) {
      observer = new ResizeObserver(() => {
        if (active) measureCaret();
      });
      observer.observe(viewportRef.current);
    }

    return () => {
      active = false;
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', handleResize);
      if (observer) observer.disconnect();
    };
  }, [measureCaret, zen]);

  const showFocusOverlay = !isFocused && status !== 'finished' && !paused;
  const showCaret = isFocused && status !== 'finished' && !paused && caretPos.ready;

  return (
    <div
      onClick={() => {
        if (!paused) focusInput();
      }}
      className="relative w-full cursor-text select-none"
    >
      <textarea
        ref={textareaRef}
        value={userInput}
        onChange={onInputChange}
        onKeyDown={onKeyDown}
        onPaste={(e) => e.preventDefault()}
        onDrop={(e) => e.preventDefault()}
        onSelect={keepCursorAtEnd}
        onFocus={onFocus}
        onBlur={onBlur}
        readOnly={status === 'finished' || paused}
        disabled={paused}
        autoFocus
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        data-gramm="false"
        aria-label="Typing input"
        className="absolute top-0 left-0 w-px h-px opacity-0 pointer-events-none resize-none overflow-hidden"
      />

      <div
        ref={viewportRef}
        aria-label="Typing prompt"
        className={`relative w-full font-mono font-normal text-[18px] leading-[34px] sm:text-[25px] sm:leading-[46px] overflow-hidden ${
          zen
            ? 'h-[calc(75vh/1.1)]'
            : 'h-[102px] sm:h-[138px]'
        }`}
      >
        <div
          ref={contentRef}
          style={{ transform: `translateY(-${scrollOffset}px)` }}
          className={`relative w-full transition-transform duration-150 ease-out ${
            showFocusOverlay ? 'opacity-40 blur-[2px]' : 'opacity-100'
          }`}
        >
          {showCaret && (
            <span
              aria-hidden="true"
              style={{
                transform: `translate(${caretPos.x}px, ${caretPos.y}px)`,
                height: `${caretPos.height}px`,
              }}
              className={`absolute top-0 left-0 w-[2px] rounded-full bg-accent pointer-events-none transition-transform duration-[80ms] ease-out ${
                status === 'idle' ? 'animate-caret-blink' : 'opacity-100'
              }`}
            />
          )}

          {tokens.map((token) => (
            <span key={`w-${token.start}`}>
              <span className="inline-block whitespace-nowrap">
                {token.chars.map((expected, offset) => {
                  const idx = token.start + offset;
                  const typed = idx < userInput.length ? userInput[idx] : undefined;
                  const isCorrect = typed !== undefined && typed === expected;
                  const isWrong = typed !== undefined && typed !== expected;
                  const isUntypedNewline = typed === undefined && expected === '\n';

                  return (
                    <span
                      key={idx}
                      data-char-index={idx}
                      className={`inline-block w-[1ch] text-center align-top ${
                        isWrong
                          ? 'text-error underline decoration-solid decoration-2 decoration-error-line underline-offset-[4px]'
                          : isCorrect
                            ? 'text-correct'
                            : isUntypedNewline
                              ? 'text-muted/40'
                              : 'text-muted'
                      }`}
                    >
                      {getDisplayChar(expected, typed)}
                    </span>
                  );
                })}
              </span>
              {token.hasNewline && <br />}
            </span>
          ))}
        </div>

        {showFocusOverlay && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <span className="inline-flex items-center px-3 py-1.5 rounded-[8px] border border-border bg-modal/95 text-[12px] font-ui font-medium text-text shadow-sm">
              Click to focus
            </span>
          </div>
        )}
      </div>

      {author && (
        <p
          aria-hidden={zen || undefined}
          className={`absolute right-0 top-full mt-[6px] font-ui text-[11px] font-medium text-label pointer-events-none transition-opacity duration-200 ${
            zen ? 'opacity-0' : 'opacity-100'
          }`}
        >
          &mdash; {author}
        </p>
      )}

      {hint && (
        <p
          aria-hidden={zen || undefined}
          className={`absolute left-0 top-full mt-[6px] font-ui text-[11px] font-medium text-label pointer-events-none transition-opacity duration-200 ${
            zen ? 'opacity-0' : 'opacity-100'
          }`}
        >
          {hint}
        </p>
      )}
    </div>
  );
}

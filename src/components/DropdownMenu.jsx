import { useEffect, useLayoutEffect, useRef, useState } from 'react';

const ZOOM_SCALE = 1.1;
const MAX_POPOVER_HEIGHT = 320;
const MIN_POPOVER_HEIGHT = 120;
const VIEWPORT_MARGIN_PX = 12;

export default function DropdownMenu({
  id,
  open,
  active,
  value,
  options,
  ariaLabel,
  anchorRef,
  onSelect,
  onClose,
}) {
  const listRef = useRef(null);
  const itemRefs = useRef([]);
  const [maxHeight, setMaxHeight] = useState(MAX_POPOVER_HEIGHT);

  // Constrain menu height to available viewport below anchor (accounting for #root { zoom: 1.1 })
  useLayoutEffect(() => {
    if (!open) return;

    const updateMaxHeight = () => {
      const anchor = anchorRef?.current;
      if (!anchor) return;
      const rect = anchor.getBoundingClientRect();
      const availScreenPx = window.innerHeight - rect.bottom - VIEWPORT_MARGIN_PX;
      const availLocalPx = Math.floor(availScreenPx / ZOOM_SCALE);
      setMaxHeight(Math.max(MIN_POPOVER_HEIGHT, Math.min(MAX_POPOVER_HEIGHT, availLocalPx)));
    };

    updateMaxHeight();
    window.addEventListener('resize', updateMaxHeight);
    return () => window.removeEventListener('resize', updateMaxHeight);
  }, [open, anchorRef]);

  // Focus and scroll the selected (or first enabled) option into view inside the menu (never scrolls page)
  useEffect(() => {
    if (!open) return;
    const selectedIdx = options.findIndex((opt) => opt.value === value && !opt.disabled);
    const firstEnabledIdx = options.findIndex((opt) => !opt.disabled);
    const activeIdx = selectedIdx >= 0 ? selectedIdx : Math.max(0, firstEnabledIdx);
    const raf = requestAnimationFrame(() => {
      const list = listRef.current;
      const item = itemRefs.current[activeIdx];
      if (!item) return;
      if (list) {
        const itemTop = item.offsetTop;
        const itemBottom = itemTop + item.offsetHeight;
        if (itemTop < list.scrollTop || itemBottom > list.scrollTop + list.clientHeight) {
          list.scrollTop = Math.max(0, itemTop - (list.clientHeight - item.offsetHeight) / 2);
        }
      }
      item.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(raf);
  }, [open, options, value]);

  // Close on outside click or Escape (capture Escape so it never restarts test or exits Focus)
  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e) => {
      const anchor = anchorRef?.current;
      if (anchor && !anchor.contains(e.target)) {
        onClose({ refocus: false });
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose({ refocus: true });
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [open, anchorRef, onClose]);

  if (!open) return null;

  const findNextEnabled = (startIdx, step) => {
    const count = options.length;
    for (let i = 1; i <= count; i += 1) {
      const idx = (startIdx + i * step + count) % count;
      if (!options[idx]?.disabled) return idx;
    }
    return startIdx;
  };

  const focusItem = (idx) => {
    const list = listRef.current;
    const item = itemRefs.current[idx];
    if (!item || options[idx]?.disabled) return;
    if (list) {
      const itemTop = item.offsetTop;
      const itemBottom = itemTop + item.offsetHeight;
      if (itemTop < list.scrollTop) {
        list.scrollTop = itemTop;
      } else if (itemBottom > list.scrollTop + list.clientHeight) {
        list.scrollTop = itemBottom - list.clientHeight;
      }
    }
    item.focus({ preventScroll: true });
  };

  const handleItemKeyDown = (e, index) => {
    const count = options.length;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      focusItem(findNextEnabled(index, 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      focusItem(findNextEnabled(index, -1));
    } else if (e.key === 'Home') {
      e.preventDefault();
      focusItem(findNextEnabled(count - 1, 1));
    } else if (e.key === 'End') {
      e.preventDefault();
      focusItem(findNextEnabled(0, -1));
    } else if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
      e.preventDefault();
      if (!options[index]?.disabled) onSelect(options[index].value);
    } else if (e.key === 'Tab') {
      onClose({ refocus: false });
    }
  };

  return (
    <ul
      ref={listRef}
      id={id}
      role="menu"
      aria-label={ariaLabel}
      style={{ maxHeight: `${maxHeight}px` }}
      className="absolute left-0 right-0 top-[calc(100%+4px)] z-50 m-0 p-0 list-none rounded-[6px] overflow-y-auto overflow-x-hidden border border-border bg-modal shadow-[0_8px_24px_var(--backdrop)] overscroll-contain"
    >
      {options.map((opt, index) => {
        const isSelected = active && value === opt.value;
        const isDisabled = Boolean(opt.disabled);
        return (
          <li key={opt.value} role="none" className="m-0 p-0">
            <button
              ref={(el) => {
                itemRefs.current[index] = el;
              }}
              type="button"
              role="menuitemradio"
              aria-checked={isSelected}
              disabled={isDisabled}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                if (!isDisabled) onSelect(opt.value);
              }}
              onKeyDown={(e) => handleItemKeyDown(e, index)}
              onKeyUp={(e) => {
                if (e.key === ' ' || e.key === 'Enter') e.preventDefault();
              }}
              className={`w-full h-[28px] px-[10px] font-ui text-[12px] font-medium leading-none flex items-center justify-center text-center whitespace-nowrap transition-colors duration-150 focus:outline-none ${
                isDisabled
                  ? 'opacity-40 text-label cursor-not-allowed'
                  : isSelected
                    ? 'cursor-pointer text-accent bg-accent/15 hover:bg-accent/25 focus:bg-accent/25'
                    : 'cursor-pointer text-text bg-transparent hover:bg-accent hover:text-on-accent focus:bg-accent focus:text-on-accent'
              }`}
            >
              {opt.label}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

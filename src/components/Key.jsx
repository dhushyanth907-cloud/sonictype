import { memo } from 'react';
import { FINGER_VAR } from '../data/keyboard.js';

function Key({ keyDef, isNext, flashType, flashId, showFingerGuide }) {
  const fingerColor = FINGER_VAR[keyDef.finger];

  return (
    <div
      aria-hidden="true"
      onMouseDown={(e) => e.preventDefault()}
      style={{ flexGrow: keyDef.width, flexBasis: 0 }}
      className={`relative h-[32.5px] min-w-0 rounded-[5px] border bg-keycap font-mono flex flex-col items-center justify-center select-none overflow-hidden transition-[border-color,background-color,box-shadow,color] duration-75 ${
        isNext
          ? 'key-next text-text'
          : 'border-border/80 text-text/90'
      }`}
    >
      {flashType && (
        <span
          key={flashId}
          aria-hidden="true"
          className={`absolute inset-0 rounded-[4px] pointer-events-none border animate-key-flash ${
            flashType === 'correct'
              ? 'bg-correct/25 border-correct'
              : 'bg-error/25 border-error'
          }`}
        />
      )}

      <div
        className={`relative z-10 flex flex-col items-center justify-center leading-none ${
          showFingerGuide || keyDef.hasBump ? '-translate-y-[2px]' : ''
        }`}
      >
        {keyDef.shift ? (
          <>
            <span className="text-[7px] font-normal leading-none text-label">
              {keyDef.shift}
            </span>
            <span className="text-[11px] font-medium leading-none mt-[1.5px]">
              {keyDef.label}
            </span>
          </>
        ) : (
          <span
            className={
              keyDef.isNamed
                ? 'text-[10px] font-medium leading-none tracking-[-0.01em] whitespace-nowrap'
                : 'text-[12px] font-medium leading-none'
            }
          >
            {keyDef.label}
          </span>
        )}
      </div>

      {keyDef.hasBump && (
        <span
          aria-hidden="true"
          className="key-bump absolute bottom-[5.5px] left-1/2 -translate-x-1/2 w-[9px] h-[2px] rounded-full pointer-events-none"
        />
      )}

      <span
        aria-hidden="true"
        style={{ backgroundColor: fingerColor }}
        className={`absolute bottom-[2px] left-1/2 -translate-x-1/2 w-[18px] h-[2px] rounded-full pointer-events-none transition-opacity duration-150 ${
          showFingerGuide ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}

export default memo(Key);

import { useMemo } from 'react';
import { KEYBOARD_ROWS, mapCharToKey } from '../data/keyboard.js';

function getHeatColor(count, maxCount) {
  if (!count || count <= 0) return null;
  if (maxCount <= 1) return 'var(--heat-low)';
  if (maxCount === 2) return count === 1 ? 'var(--heat-low)' : 'var(--heat-high)';
  const ratio = count / maxCount;
  if (ratio <= 1 / 3) return 'var(--heat-low)';
  if (ratio <= 2 / 3) return 'var(--heat-mid)';
  return 'var(--heat-high)';
}

function getShortLabel(keyDef) {
  if (keyDef.id === 'Backspace') return 'Bksp';
  if (keyDef.id === 'Enter') return 'Ent';
  if (keyDef.id === 'LShift' || keyDef.id === 'RShift') return 'Shft';
  if (keyDef.id === 'LCtrl' || keyDef.id === 'RCtrl') return 'Ctrl';
  if (keyDef.id === 'LWin' || keyDef.id === 'RWin') return 'Win';
  if (keyDef.id === 'LAlt' || keyDef.id === 'RAlt') return 'Alt';
  if (keyDef.id === 'Space') return '';
  if (keyDef.id === 'Menu') return 'Menu';
  return keyDef.label;
}

export default function Heatmap({ weakKeys = {} }) {
  const { countsByKey, maxCount, missedKeyCount } = useMemo(() => {
    const map = {};
    let max = 0;

    for (const [char, count] of Object.entries(weakKeys || {})) {
      if (typeof count !== 'number' || count <= 0) continue;
      const physicalKey = mapCharToKey(char).main;
      if (!physicalKey) continue;
      map[physicalKey] = (map[physicalKey] || 0) + count;
      if (map[physicalKey] > max) max = map[physicalKey];
    }

    return {
      countsByKey: map,
      maxCount: max,
      missedKeyCount: Object.keys(map).length,
    };
  }, [weakKeys]);

  return (
    <div className="w-full flex flex-col">
      <div className="w-full rounded-[8px] border border-border/70 bg-card p-[8px] flex flex-col gap-[3px] transition-colors duration-200">
        {KEYBOARD_ROWS.map((row, rowIndex) => (
          <div key={rowIndex} className="w-full flex items-center gap-[3px]">
            {row.map((keyDef) => {
              const count = countsByKey[keyDef.id] || 0;
              const heatColor = getHeatColor(count, maxCount);
              const title =
                count > 0
                  ? `${keyDef.label}: ${count} ${count === 1 ? 'miss' : 'misses'}`
                  : keyDef.label;

              return (
                <div
                  key={keyDef.id}
                  title={title}
                  style={{
                    flexGrow: keyDef.width,
                    flexBasis: 0,
                    backgroundColor: heatColor
                      ? `color-mix(in oklab, ${heatColor} var(--heat-tint), var(--card))`
                      : undefined,
                    borderColor: heatColor || undefined,
                  }}
                  className={`h-[21px] min-w-0 rounded-[3.5px] border font-mono text-[7px] leading-none flex items-center justify-center select-none overflow-hidden transition-colors duration-200 ${
                    heatColor
                      ? 'text-text font-medium'
                      : 'bg-keycap border-border/70 text-label'
                  }`}
                >
                  {getShortLabel(keyDef)}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <div className="mt-[8px] flex items-center justify-between gap-2 text-[10px] font-ui text-label">
        <span className="tabular-nums">
          {missedKeyCount} {missedKeyCount === 1 ? 'key' : 'keys'}
        </span>

        <div className="flex items-center gap-[5px]">
          <span>Fewer misses</span>
          <span
            aria-hidden="true"
            className="inline-block w-[8px] h-[8px] rounded-[2px] bg-heat-low"
          />
          <span
            aria-hidden="true"
            className="inline-block w-[8px] h-[8px] rounded-[2px] bg-heat-mid"
          />
          <span
            aria-hidden="true"
            className="inline-block w-[8px] h-[8px] rounded-[2px] bg-heat-high"
          />
          <span>More misses</span>
        </div>
      </div>
    </div>
  );
}

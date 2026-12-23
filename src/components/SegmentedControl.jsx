export const SEGMENT_GROUP_CLASS =
  'inline-flex flex-wrap items-center justify-center gap-[2px] min-h-[32px] p-[3px] rounded-[8px] border border-border bg-control transition-[opacity,background-color,border-color] duration-200';

export function getSegmentItemClass({ active, disabled = false, groupDisabled = false }) {
  const base =
    'h-[24px] px-[10px] rounded-[6px] border font-ui text-[12px] font-medium leading-none whitespace-nowrap inline-flex items-center justify-center transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-1 focus-visible:ring-offset-bg';
  if (disabled && !groupDisabled) {
    return `${base} opacity-35 pointer-events-none cursor-not-allowed text-label border-transparent`;
  }
  if (active) {
    return `${base} cursor-pointer text-accent bg-accent/15 border-accent/30`;
  }
  return `${base} cursor-pointer text-label bg-transparent border-transparent hover:text-text`;
}

export default function SegmentedControl({
  items,
  value,
  onChange,
  ariaLabel,
  disabled = false,
  className = '',
}) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      aria-disabled={disabled || undefined}
      className={`${SEGMENT_GROUP_CLASS} ${
        disabled ? 'opacity-40 pointer-events-none' : ''
      } ${className}`}
    >
      {items.map((item, idx) => {
        if (item.divider) {
          return (
            <span
              key={`divider-${idx}`}
              aria-hidden="true"
              className="w-px h-[14px] bg-border/60 mx-[4px] shrink-0"
            />
          );
        }

        const isActive = value === item.value;
        const isItemDisabled = disabled || Boolean(item.disabled);

        return (
          <button
            key={item.value}
            type="button"
            disabled={isItemDisabled}
            aria-pressed={isActive}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onChange(item.value)}
            className={getSegmentItemClass({
              active: isActive,
              disabled: isItemDisabled,
              groupDisabled: disabled,
            })}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

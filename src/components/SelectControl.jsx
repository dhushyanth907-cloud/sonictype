import { ChevronDown } from 'lucide-react';

export default function SelectControl({
  icon: Icon,
  value,
  onChange,
  options,
  ariaLabel,
  placeholder,
  variant = 'default',
  active = false,
  className = '',
}) {
  const isSegment = variant === 'segment';

  const wrapperClass = isSegment
    ? `relative inline-flex items-center h-[24px] max-w-full rounded-[6px] border transition-colors duration-200 focus-within:ring-2 focus-within:ring-accent focus-within:ring-offset-1 focus-within:ring-offset-bg ${
        active
          ? 'text-accent bg-accent/15 border-accent/30'
          : 'text-label bg-transparent border-transparent hover:text-text'
      } ${className}`
    : `relative inline-flex items-center h-[30px] min-w-[84px] max-w-full rounded-[8px] border border-border bg-control transition-colors duration-200 hover:border-text/40 focus-within:ring-2 focus-within:ring-accent focus-within:ring-offset-1 focus-within:ring-offset-bg ${className}`;

  const selectClass = isSegment
    ? 'appearance-none bg-transparent h-full w-full max-w-full rounded-[6px] font-ui text-[12px] font-medium leading-none text-center text-current cursor-pointer focus:outline-none transition-colors duration-200 px-[22px]'
    : `appearance-none bg-transparent h-full w-full max-w-full rounded-[8px] font-ui text-[12px] font-medium text-center text-text cursor-pointer focus:outline-none transition-colors duration-200 ${
        Icon ? 'px-[28px]' : 'px-[26px]'
      }`;

  const chevronClass = isSegment
    ? 'w-[12px] h-[12px] text-current opacity-80 absolute right-[7px] pointer-events-none transition-colors duration-200'
    : 'w-[13px] h-[13px] text-label absolute right-[8px] pointer-events-none transition-colors duration-200';

  return (
    <div className={wrapperClass}>
      {Icon && !isSegment && (
        <Icon
          className="w-[14px] h-[14px] text-label absolute left-[9px] pointer-events-none transition-colors duration-200"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      )}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={ariaLabel}
        className={selectClass}
      >
        {placeholder !== undefined && (
          <option value="" hidden>
            {placeholder}
          </option>
        )}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} disabled={opt.disabled}>
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown
        className={chevronClass}
        strokeWidth={1.75}
        aria-hidden="true"
      />
    </div>
  );
}

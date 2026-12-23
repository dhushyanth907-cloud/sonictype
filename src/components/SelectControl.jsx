import { ChevronDown } from 'lucide-react';

export default function SelectControl({
  icon: Icon,
  value,
  onChange,
  options,
  ariaLabel,
  className = '',
}) {
  return (
    <div
      className={`relative inline-flex items-center h-[30px] min-w-[84px] max-w-full rounded-[8px] border border-border bg-control transition-colors duration-200 hover:border-text/40 focus-within:ring-2 focus-within:ring-accent focus-within:ring-offset-1 focus-within:ring-offset-bg ${className}`}
    >
      {Icon && (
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
        className={`appearance-none bg-transparent h-full w-full max-w-full rounded-[8px] font-ui text-[12px] font-medium text-text cursor-pointer focus:outline-none transition-colors duration-200 ${
          Icon ? 'pl-[28px] pr-[26px]' : 'pl-[10px] pr-[26px]'
        }`}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} disabled={opt.disabled}>
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown
        className="w-[13px] h-[13px] text-label absolute right-[8px] pointer-events-none transition-colors duration-200"
        strokeWidth={1.75}
        aria-hidden="true"
      />
    </div>
  );
}

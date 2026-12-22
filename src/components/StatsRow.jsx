import { formatClock } from '../utils/stats.js';

export default function StatsRow({
  stats,
  status,
  isTimed,
  completedWords,
  totalWords,
  hidden = false,
}) {
  const timeValue = isTimed
    ? formatClock(stats.remainingSeconds ?? 0)
    : formatClock(stats.elapsedSeconds ?? 0);

  const rightLabel = isTimed
    ? `${stats.remainingSeconds ?? 0}s left`
    : `${completedWords ?? 0} / ${totalWords ?? 0} words`;

  const progress = Math.min(100, Math.max(0, stats.progress ?? 0));

  return (
    <div
      aria-hidden={hidden || undefined}
      className={`w-full flex flex-wrap items-center justify-between gap-x-4 gap-y-2 min-h-[24px] transition-opacity duration-200 ${
        hidden ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="flex items-baseline gap-[22px]">
        <div className="flex items-baseline gap-[7px]">
          <span className="text-[10px] font-medium uppercase tracking-[0.06em] text-label transition-colors duration-200">
            WPM
          </span>
          <span className="font-display font-medium text-[18px] leading-none tabular-nums text-text">
            {stats.wpm}
          </span>
        </div>

        <div className="flex items-baseline gap-[7px]">
          <span className="text-[10px] font-medium uppercase tracking-[0.06em] text-label transition-colors duration-200">
            ACC
          </span>
          <span className="font-display font-medium text-[18px] leading-none tabular-nums text-text">
            {stats.accuracy}%
          </span>
        </div>

        <div className="flex items-baseline gap-[7px]">
          <span className="text-[10px] font-medium uppercase tracking-[0.06em] text-label transition-colors duration-200">
            TIME
          </span>
          <span className="font-display font-medium text-[18px] leading-none tabular-nums text-accent">
            {timeValue}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-[10px]">
        <span className="text-[11px] font-medium tabular-nums whitespace-nowrap text-label transition-colors duration-200">
          {rightLabel}
        </span>
        <div
          className="w-[52px] h-[3px] rounded-full bg-surface overflow-hidden shrink-0 transition-colors duration-200"
          role="progressbar"
          aria-valuenow={Math.round(progress)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Test progress"
        >
          <div
            style={{ width: `${progress}%` }}
            className="h-full rounded-full bg-accent transition-[width] duration-150"
          />
        </div>
      </div>
    </div>
  );
}

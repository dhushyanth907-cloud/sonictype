import { formatClock } from '../utils/stats.js';

const STAT_LABEL_CLASS =
  'font-ui text-[10px] font-medium uppercase tracking-[0.06em] text-label transition-colors duration-200';

export default function StatsRow({
  stats,
  status,
  isTimed,
  completedWords,
  totalWords,
  completedSections = null,
  totalSections = null,
  sectionLabel = 'quotes',
  onStop,
  hidden = false,
}) {
  const timeValue = isTimed
    ? formatClock(stats.remainingSeconds ?? 0)
    : formatClock(stats.elapsedSeconds ?? 0);

  const rightLabel = isTimed
    ? `${stats.remainingSeconds ?? 0}s left`
    : totalSections !== null
      ? `${completedSections ?? 0} / ${totalSections} ${sectionLabel}`
      : `${completedWords ?? 0} / ${totalWords ?? 0} words`;

  const progress = Math.min(100, Math.max(0, stats.progress ?? 0));
  const canStop = status === 'running';

  return (
    <div
      aria-hidden={hidden || undefined}
      className={`w-full flex flex-wrap items-center justify-between gap-x-4 gap-y-2 min-h-[24px] transition-opacity duration-200 ${
        hidden ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="flex items-baseline gap-[22px]">
        <div className="flex items-baseline gap-[7px]">
          <span className={STAT_LABEL_CLASS}>WPM</span>
          <span className="font-display font-medium text-[18px] leading-none tabular-nums text-text">
            {stats.wpm}
          </span>
        </div>

        <div className="flex items-baseline gap-[7px]">
          <span className={STAT_LABEL_CLASS}>ACC</span>
          <span className="font-display font-medium text-[18px] leading-none tabular-nums text-text">
            {stats.accuracy}%
          </span>
        </div>

        <div className="flex items-baseline gap-[7px]">
          <span className={STAT_LABEL_CLASS}>TIME</span>
          <span className="font-display font-medium text-[18px] leading-none tabular-nums text-accent">
            {timeValue}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-[10px] shrink-0">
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
        <button
          type="button"
          aria-label="Stop test"
          disabled={!canStop}
          onMouseDown={(e) => e.preventDefault()}
          onClick={onStop}
          className="badge-error normal-case justify-center leading-none shrink-0 cursor-pointer transition-colors duration-200 enabled:hover:bg-error/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-1 focus-visible:ring-offset-bg disabled:opacity-40 disabled:cursor-default"
        >
          Stop (Esc)
        </button>
      </div>
    </div>
  );
}

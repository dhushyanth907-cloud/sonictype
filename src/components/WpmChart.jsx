import { useId } from 'react';

function buildSmoothPath(points, baselineY) {
  if (points.length === 0) return '';
  if (points.length === 1) {
    return `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  }

  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = Math.min(baselineY, Math.max(0, p1.y + (p2.y - p0.y) / 6));
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = Math.min(baselineY, Math.max(0, p2.y - (p3.y - p1.y) / 6));

    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }

  return d;
}

function niceMaxWpm(rawMax) {
  const safe = Math.max(rawMax, 10);
  if (safe <= 20) return 20;
  if (safe <= 40) return Math.ceil(safe / 10) * 10;
  return Math.ceil(safe / 20) * 20;
}

export default function WpmChart({ samples = [], fallbackWpm = 0 }) {
  const gradientId = useId();

  const width = 340;
  const height = 136;
  const padLeft = 30;
  const padRight = 10;
  const padTop = 10;
  const padBottom = 22;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;
  const baselineY = padTop + innerH;

  // Normalize samples (handle tests under 2 seconds cleanly)
  const cleanSamples =
    samples.length > 0
      ? samples
      : [{ second: 1, wpm: Math.max(0, fallbackWpm), errors: 0 }];

  const firstSec = cleanSamples[0].second;
  const series =
    cleanSamples.length === 1
      ? [{ second: 0, wpm: 0, errors: 0 }, cleanSamples[0]]
      : firstSec > 0
        ? [{ second: 0, wpm: cleanSamples[0].wpm, errors: 0 }, ...cleanSamples]
        : cleanSamples;

  const maxSec = Math.max(1, series[series.length - 1].second);
  const rawMaxWpm = Math.max(...series.map((s) => s.wpm), 0);
  const maxY = niceMaxWpm(rawMaxWpm);
  const midY = Math.round(maxY / 2);

  const points = series.map((s) => ({
    ...s,
    x: padLeft + (s.second / maxSec) * innerW,
    y: baselineY - (Math.max(0, s.wpm) / maxY) * innerH,
  }));

  const errorPoints = points.filter((p) => p.errors > 0 && p.second > 0);
  const yTicks = [maxY, midY, 0];

  // Downsample curve points only for long series (e.g. 120s) so the line stays readable
  let chartPoints = points;
  if (points.length > 48) {
    const targetBuckets = 36;
    const step = (points.length - 1) / (targetBuckets - 1);
    const sampled = [];
    for (let i = 0; i < targetBuckets; i += 1) {
      const idx = Math.round(i * step);
      sampled.push(points[idx]);
    }
    chartPoints = sampled;
  }
  const smoothLinePath = buildSmoothPath(chartPoints, baselineY);
  const smoothAreaPath =
    chartPoints.length > 1
      ? `${smoothLinePath} L ${chartPoints[chartPoints.length - 1].x.toFixed(2)} ${baselineY.toFixed(2)} L ${chartPoints[0].x.toFixed(2)} ${baselineY.toFixed(2)} Z`
      : '';

  let xTicks;
  if (maxSec <= 2) {
    xTicks = [0, maxSec];
  } else if (maxSec <= 35) {
    xTicks = [0, Math.round(maxSec / 2), maxSec];
  } else if (maxSec <= 70) {
    xTicks = [0, Math.round(maxSec / 3), Math.round((2 * maxSec) / 3), maxSec];
  } else {
    const step = Math.round(maxSec / 4);
    xTicks = [0, step, step * 2, step * 3, maxSec];
  }

  const lineStrokeWidth = maxSec >= 60 ? '1.6' : '2';
  const errorDotRadius = maxSec >= 90 ? '2.2' : maxSec >= 45 ? '2.7' : '3.2';

  return (
    <div className="w-full flex flex-col">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto block overflow-visible"
        role="img"
        aria-label="WPM consistency chart"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.24" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
        </defs>

        {yTicks.map((val) => {
          const y = baselineY - (val / maxY) * innerH;
          return (
            <g key={val}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="var(--border)"
                strokeOpacity="0.45"
                strokeWidth="1"
                strokeDasharray={val === 0 ? undefined : '3 3'}
              />
              <text
                x={padLeft - 6}
                y={y + 3}
                textAnchor="end"
                fill="var(--label)"
                fontSize="8.5"
                fontFamily="var(--font-ui)"
              >
                {val}
              </text>
            </g>
          );
        })}

        {xTicks.map((sec, idx) => {
          const x = padLeft + (sec / maxSec) * innerW;
          const anchor = idx === 0 ? 'start' : idx === xTicks.length - 1 ? 'end' : 'middle';
          return (
            <text
              key={`${sec}-${idx}`}
              x={x}
              y={height - 6}
              textAnchor={anchor}
              fill="var(--label)"
              fontSize="8.5"
              fontFamily="var(--font-ui)"
            >
              {sec}s
            </text>
          );
        })}

        {smoothAreaPath && <path d={smoothAreaPath} fill={`url(#${gradientId})`} />}

        {smoothLinePath && (
          <path
            d={smoothLinePath}
            fill="none"
            stroke="var(--accent)"
            strokeWidth={lineStrokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {errorPoints.map((pt, idx) => (
          <circle
            key={`err-${pt.second}-${idx}`}
            cx={pt.x}
            cy={pt.y}
            r={errorDotRadius}
            fill="var(--error)"
            stroke="var(--card)"
            strokeWidth="1.25"
          >
            <title>{`${pt.second}s: ${pt.wpm} WPM (${pt.errors} ${pt.errors === 1 ? 'error' : 'errors'})`}</title>
          </circle>
        ))}
      </svg>

      <span className="mt-[4px] font-ui text-[10px] text-label">
        WPM over elapsed time
      </span>
    </div>
  );
}

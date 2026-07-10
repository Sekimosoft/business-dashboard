"use client";

import { formatNumber, t } from "@/lib/i18n";
import { useLocale } from "@/lib/locale-context";
import type { TrendPoint } from "@/lib/types";

type TrendChartProps = {
  points: TrendPoint[];
};

const WIDTH = 760;
const HEIGHT = 280;
const PADDING = 24;

function buildPath(points: Array<{ x: number; y: number }>): string {
  return points.map((point, index) => `${index === 0 ? "M" : "L"}${point.x},${point.y}`).join(" ");
}

export function TrendChart({ points }: TrendChartProps) {
  const { locale } = useLocale();

  if (points.length === 0) {
    return (
      <section className="panel chartPanel">
        <h2>{t(locale, "trendTitle")}</h2>
        <p className="emptyText">{t(locale, "emptyBody")}</p>
      </section>
    );
  }

  const values = points.map((point) => point.leads);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = Math.max(max - min, 1);

  const svgPoints = points.map((point, index) => {
    const x = PADDING + (index / Math.max(points.length - 1, 1)) * (WIDTH - PADDING * 2);
    const y = HEIGHT - PADDING - ((point.leads - min) / range) * (HEIGHT - PADDING * 2);
    return { x, y };
  });

  const linePath = buildPath(svgPoints);
  const areaPath = `${linePath} L ${svgPoints.at(-1)?.x},${HEIGHT - PADDING} L ${svgPoints[0].x},${HEIGHT - PADDING} Z`;

  return (
    <section className="panel chartPanel">
      <div className="panelHeader">
        <h2>{t(locale, "trendTitle")}</h2>
        <p className="hint">{formatNumber(locale, max)}</p>
      </div>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={t(locale, "trendTitle")}>
        <defs>
          <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(20,184,166,0.35)" />
            <stop offset="100%" stopColor="rgba(20,184,166,0.02)" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill="url(#trendFill)" />
        <path d={linePath} fill="none" stroke="#14b8a6" strokeWidth="3" strokeLinecap="round" />
        {svgPoints.map((point, index) => (
          <circle key={`${point.x}-${point.y}`} cx={point.x} cy={point.y} r="3.5" fill="#5eead4">
            <title>{`${points[index].date}: ${formatNumber(locale, points[index].leads)}`}</title>
          </circle>
        ))}
      </svg>
    </section>
  );
}

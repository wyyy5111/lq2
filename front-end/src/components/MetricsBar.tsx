import type { ReactNode } from 'react';
import { ArrowBigDown, ArrowUp, CircleDot } from 'lucide-react';
import { cn } from '@/lib/utils';

type MetricTrend = 'up' | 'down' | 'stable';

type MetricItem = {
  id: string;
  label: string;
  unit: string;
  value: number;
  trend?: MetricTrend;
  highlight?: boolean;
};

type MetricsBarProps = {
  items: MetricItem[];
  className?: string;
};

const ICONS: Record<MetricTrend, ReactNode> = {
  up: <ArrowUp className="h-4 w-4 text-emerald-500" />,
  down: <ArrowBigDown className="h-4 w-4 text-accent" />,
  stable: <CircleDot className="h-4 w-4 text-slate-400" />,
};

const TREND_TEXT: Record<MetricTrend, string> = {
  up: '上升',
  down: '下降',
  stable: '稳定',
};

export function MetricsBar({ items, className }: MetricsBarProps) {
  return (
    <div
      className={cn(
        'grid gap-3 rounded-3xl border border-white/60 bg-white/85 p-4 shadow-lg backdrop-blur dark:border-slate-800/60 dark:bg-slate-900/70 md:grid-cols-3',
        className,
      )}
    >
      {items.map((item) => {
        const trend: MetricTrend = item.trend ?? 'stable';
        return (
          <div
            key={item.id}
            className={cn(
              'flex items-center justify-between rounded-2xl border border-transparent bg-white/80 px-4 py-3 text-sm shadow-sm dark:bg-slate-900/70',
              item.highlight && 'border-brand/40 bg-brand/10',
            )}
          >
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-300">{item.label}</p>
              <p className="text-xl font-semibold text-slate-900 dark:text-slate-100">
                {item.value.toFixed(1)} {item.unit}
              </p>
            </div>
            <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
              {ICONS[trend]}
              <span>{TREND_TEXT[trend]}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}


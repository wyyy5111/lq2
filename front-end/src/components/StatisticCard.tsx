import { cn } from '@/lib/utils';

type TrendInfo = { direction: 'up' | 'down' | 'flat'; value: number; hint?: string } | undefined;

type StatisticCardProps = {
  label: string;
  value: string | number;
  unit?: string;
  trend?: TrendInfo;
  caption?: string;
  className?: string;
};

const TREND_PREFIX: Record<'up' | 'down' | 'flat', string> = {
  up: '+',
  down: '-',
  flat: '±',
};

export function StatisticCard({ label, value, unit, trend, caption, className }: StatisticCardProps) {
  const trendCopy = trend
    ? `${TREND_PREFIX[trend.direction]}${trend.value.toFixed(1)}%${trend.hint ? ` · ${trend.hint}` : ''}`
    : undefined;

  return (
    <div
      className={cn(
        'rounded-3xl border border-white/60 bg-white/85 p-4 shadow-lg backdrop-blur dark:border-slate-800/60 dark:bg-slate-900/70',
        className,
      )}
    >
      <p className="text-xs text-slate-500 dark:text-slate-300">{label}</p>
      <div className="mt-2 flex items-end gap-2">
        <p className="text-3xl font-semibold text-slate-900 dark:text-slate-100">{value}</p>
        {unit ? <span className="pb-1 text-xs text-slate-400 dark:text-slate-500">{unit}</span> : null}
      </div>
      <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
        {trendCopy ? <span>{trendCopy}</span> : <span />}
        {caption ? <span>{caption}</span> : null}
      </div>
    </div>
  );
}


import { useMemo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import type { MetricsFrame } from '@/lib/api';

type MetricBounds = {
  type: 'between' | 'max' | 'min';
  min?: number;
  max?: number;
  unit?: string;
};

type MetricThresholdMeta = {
  rangeText?: string;
  bounds?: MetricBounds;
};

interface MetricSummary {
  key: string;
  label: string;
  value: number | null;
  unit?: string;
  rangeText?: string;
  outOfRangeCount: number;
  latestValueOutOfRange: boolean;
}

interface LiveMetricsDisplayProps {
  videoUrl: string;
  metricsData: MetricsFrame[];
  metricLabels: Record<string, string>;
  trainingType?: 'dribbling' | 'defense' | 'shooting';
  metricThresholds?: Record<string, MetricThresholdMeta>;
}

const TRAINING_NAME_MAP: Record<NonNullable<LiveMetricsDisplayProps['trainingType']>, string> = {
  dribbling: '运球训练',
  defense: '防守训练',
  shooting: '投篮训练',
};

function extractUnit(source?: string) {
  if (!source) return undefined;
  const normalized = source.replace(/\s+/g, '');
  const parenMatch = normalized.match(/[（(]([^（）()]+)[)）]/);
  if (parenMatch) return parenMatch[1];
  const unitMatch = normalized.match(/(?:<=|>=|~|\d)([a-zA-Z%/]+)$/);
  return unitMatch ? unitMatch[1] : undefined;
}

function isValueOutOfRange(value: number, bounds: MetricBounds | undefined) {
  if (!bounds) return false;
  if (bounds.type === 'between') {
    if (typeof bounds.min === 'number' && value < bounds.min) return true;
    if (typeof bounds.max === 'number' && value > bounds.max) return true;
    return false;
  }
  if (bounds.type === 'max') {
    return typeof bounds.max === 'number' ? value > bounds.max : false;
  }
  if (bounds.type === 'min') {
    return typeof bounds.min === 'number' ? value < bounds.min : false;
  }
  return false;
}

function formatTimestamp(timestamp?: number) {
  if (timestamp === undefined || timestamp === null) return '—';
  const date = new Date(timestamp * 1000);
  if (Number.isNaN(date.getTime())) return String(timestamp);
  return date.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

function formatValue(value: number | null) {
  if (value === null) return '--';
  if (!Number.isFinite(value)) return '--';
  if (Math.abs(value) >= 100) return value.toFixed(1);
  return value.toFixed(2);
}

export function LiveMetricsDisplay({
  videoUrl,
  metricsData,
  metricLabels,
  trainingType,
  metricThresholds,
}: LiveMetricsDisplayProps) {
  const latestSnapshot = metricsData?.[metricsData.length - 1];
  const latestPerson = latestSnapshot?.people?.[0];

  const metricSummaries = useMemo<MetricSummary[]>(() => {
    const keys: string[] = [];
    const seen = new Set<string>();

    for (const key of Object.keys(metricLabels)) {
      keys.push(key);
      seen.add(key);
    }

    if (latestPerson?.metrics) {
      for (const key of Object.keys(latestPerson.metrics)) {
        if (!seen.has(key)) {
          keys.push(key);
          seen.add(key);
        }
      }
    }

    return keys.map((key) => {
      const threshold = metricThresholds?.[key];
      const bounds = threshold?.bounds;
      const unit = bounds?.unit ?? extractUnit(metricLabels[key]) ?? extractUnit(threshold?.rangeText);
      const valueRaw = latestPerson?.metrics?.[key];
      const numericValue = typeof valueRaw === 'number' && Number.isFinite(valueRaw) ? valueRaw : null;
      const latestValueOutOfRange = typeof numericValue === 'number' ? isValueOutOfRange(numericValue, bounds) : false;

      const outOfRangeCount = bounds
        ? metricsData.reduce((count, frame) => {
            const person = frame.people?.[0];
            const frameValue = person?.metrics?.[key];
            if (typeof frameValue !== 'number' || !Number.isFinite(frameValue)) {
              return count;
            }
            return count + (isValueOutOfRange(frameValue, bounds) ? 1 : 0);
          }, 0)
        : 0;

      return {
        key,
        label: metricLabels[key] ?? key,
        value: numericValue,
        unit,
        rangeText: threshold?.rangeText,
        outOfRangeCount,
        latestValueOutOfRange,
      } satisfies MetricSummary;
    });
  }, [latestPerson, metricLabels, metricThresholds, metricsData]);

  const trainingLabel = trainingType ? TRAINING_NAME_MAP[trainingType] : '实时训练';
  const metricCount = metricSummaries.length;

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden border border-cyan-500/30 bg-slate-900/85 shadow-xl shadow-cyan-500/20 backdrop-blur">
        <CardContent className="p-0">
          <div className="relative aspect-video bg-slate-950/60">
            {videoUrl ? (
              <video
                src={videoUrl}
                controls
                preload="metadata"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-sm text-cyan-200/70">
                <span>等待上传或处理完成的视频</span>
                <span className="text-xs text-cyan-200/40">请先上传训练视频以查看实时指标</span>
              </div>
            )}

            {latestSnapshot && (
              <div className="absolute bottom-4 left-4 flex flex-wrap gap-2 rounded-lg border border-cyan-500/40 bg-slate-900/75 px-3 py-2 text-xs text-cyan-100 shadow-lg shadow-cyan-500/30 backdrop-blur">
                <span>帧号：{latestSnapshot.frame}</span>
                <span>时间：{formatTimestamp(latestSnapshot.timestamp)}</span>
                <span>识别人数：{latestSnapshot.people.length}</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 text-sm text-cyan-200/80">
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-200">
              {trainingLabel}
            </span>
            <span className="text-base font-medium text-cyan-100">实时指标数据</span>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs text-cyan-200/60">
            <span>当前帧：{latestSnapshot?.frame ?? '--'}</span>
            <span>更新时间：{formatTimestamp(latestSnapshot?.timestamp)}</span>
            <span>指标数：{metricCount}</span>
          </div>
        </div>
      </div>

      {metricCount === 0 ? (
        <div className="flex min-h-[200px] items-center justify-center rounded-2xl border border-dashed border-cyan-500/30 text-sm text-cyan-200/70">
          暂无指标可展示，请等待分析完成或重新上传视频。
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {metricSummaries.map((metric) => {
            const displayValue = formatValue(metric.value);
            const hasAnomaly = metric.outOfRangeCount > 0;

            return (
              <div
                key={metric.key}
                className="relative overflow-hidden rounded-2xl border border-cyan-500/25 bg-slate-900/80 p-5 shadow-lg shadow-cyan-500/10 transition-transform duration-300 hover:-translate-y-1 hover:shadow-cyan-500/20"
              >
                <div className="pointer-events-none absolute inset-0 opacity-20 mix-blend-plus-lighter">
                  <div className="absolute -top-12 right-0 h-28 w-28 rounded-full bg-cyan-500/30 blur-3xl" />
                </div>

                <div className="relative flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate text-sm font-semibold text-cyan-100">{metric.label}</span>
                      {metric.rangeText && <span className="text-xs text-cyan-300/70">标准：{metric.rangeText}</span>}
                    </div>
                    <span className="inline-flex items-center rounded-full border border-cyan-400/30 bg-cyan-500/10 px-2 py-0.5 text-[10px] uppercase tracking-wide text-cyan-200">
                      Live
                    </span>
                  </div>

                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-2xl font-semibold text-cyan-100">
                      {displayValue}
                      {metric.unit && <span className="ml-1 text-sm font-normal text-cyan-300/70">{metric.unit}</span>}
                    </span>
                    <span className="text-xs text-cyan-300/60">最近帧：{latestSnapshot?.frame ?? '--'}</span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-cyan-300/60">
                    <span>异常次数：{metric.outOfRangeCount}</span>
                    <span>最新状态：{metric.latestValueOutOfRange ? '越界' : '正常'}</span>
                  </div>

                  <div
                    className={`w-fit rounded-full px-2 py-1 text-xs font-medium ${
                      hasAnomaly
                        ? 'border border-rose-400/40 bg-rose-500/20 text-rose-200'
                        : 'border border-emerald-400/30 bg-emerald-500/15 text-emerald-200'
                    }`}
                  >
                    {hasAnomaly ? `检测到 ${metric.outOfRangeCount} 次异常` : '暂无异常波动'}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

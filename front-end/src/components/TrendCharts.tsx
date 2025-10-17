import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import type { TrendPoint } from '@/types';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

type TrendTab = {
  key: string;
  label: string;
  unit?: string;
  line: TrendPoint[];
  bar?: TrendPoint[];
  summary?: string;
  metricLabel?: string;
};

type PieSlice = {
  name: string;
  value: number;
};

type TrendChartsProps = {
  tabs: TrendTab[];
  pie?: PieSlice[];
  className?: string;
  palette?: string[];
  lineCardTitle?: string;
  lineCardSubtitle?: string;
  barCardTitle?: string;
  barCardSubtitle?: string;
  barMetricLabel?: string;
  lineMetricLabel?: string;
};

const DEFAULT_COLORS = ['#1f4ab8', '#ff6b6b', '#0f172a', '#94a3b8'];

export function TrendCharts({
  tabs,
  pie,
  className,
  palette = DEFAULT_COLORS,
  lineCardTitle = '指标趋势',
  lineCardSubtitle,
  barCardTitle = '柱状对比',
  barCardSubtitle,
  barMetricLabel = '指标值',
  lineMetricLabel = '指标值',
}: TrendChartsProps) {
  if (!tabs.length) return null;
  const defaultValue = tabs[0].key;

  const formatValue = (value: number, unit?: string) => (unit ? `${value}${unit}` : `${value}`);

  return (
    <Tabs defaultValue={defaultValue} className={cn('w-full', className)}>
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <TabsList>
          {tabs.map((tab) => (
            <TabsTrigger key={tab.key} value={tab.key}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>

      {tabs.map((tab) => (
        <TabsContent key={tab.key} value={tab.key}>
          <div className="grid gap-6 lg:grid-cols-[1.35fr,1fr]">
            <section className="glass-panel rounded-3xl border border-white/50 bg-white/90 p-6 shadow-xl backdrop-blur dark:border-slate-800/60 dark:bg-slate-900/70">
              <header className="mb-4">
                <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">{lineCardTitle}</h3>
                {lineCardSubtitle ? (
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{lineCardSubtitle}</p>
                ) : null}
              </header>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={tab.line} margin={{ top: 16, right: 24, bottom: 16, left: 0 }}>
                    <CartesianGrid strokeDasharray="4 4" stroke="#cbd5f5" opacity={0.35} />
                    <XAxis dataKey="label" stroke="#64748b" tickLine={false} axisLine={false} interval={0} tickMargin={12} fontSize={12} />
                    <YAxis
                      stroke="#64748b"
                      tickLine={false}
                      axisLine={false}
                      fontSize={12}
                      width={54}
                      tickFormatter={(value: number) => formatValue(value, tab.unit)}
                    />
                    <Tooltip
                      contentStyle={{ borderRadius: 16, border: '1px solid #dbeafe', boxShadow: '0 12px 35px rgba(31,74,184,0.12)' }}
                      labelStyle={{ color: '#1f2937' }}
                      formatter={(value: number) => [formatValue(value, tab.unit), tab.metricLabel ?? lineMetricLabel]}
                    />
                    <Line type="monotone" dataKey="value" stroke={palette[0]} strokeWidth={3} dot={{ r: 3 }} activeDot={{ r: 6 }} name={tab.metricLabel ?? lineMetricLabel} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              {tab.summary ? (
                <p className="mt-4 rounded-2xl bg-slate-50/80 p-4 text-sm leading-relaxed text-slate-500 shadow-inner dark:bg-slate-900/60 dark:text-slate-200">
                  {tab.summary}
                </p>
              ) : null}
            </section>

            <section className="space-y-4">
              <div className="rounded-3xl border border-white/60 bg-white/85 p-5 shadow-lg backdrop-blur dark:border-slate-800/60 dark:bg-slate-900/70">
                <header className="mb-3 flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">{barCardTitle}</h3>
                    {barCardSubtitle ? (
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{barCardSubtitle}</p>
                    ) : null}
                  </div>
                  {tab.unit ? (
                    <span className="rounded-full border border-brand/20 bg-brand/10 px-3 py-1 text-xs font-medium text-brand-dark">单位：{tab.unit}</span>
                  ) : null}
                </header>
                <div className="h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={tab.bar ?? tab.line} margin={{ top: 16, right: 16, bottom: 16, left: 0 }}>
                      <defs>
                        <linearGradient id="chart-bar-gradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={palette[1]} stopOpacity={0.95} />
                          <stop offset="100%" stopColor={palette[1]} stopOpacity={0.55} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#dbeafe" opacity={0.3} vertical={false} />
                      <XAxis dataKey="label" stroke="#475569" tickLine={false} axisLine={false} interval={0} tickMargin={12} fontSize={12} />
                      <YAxis
                        stroke="#475569"
                        tickLine={false}
                        axisLine={false}
                        fontSize={12}
                        width={60}
                        tickFormatter={(value: number) => formatValue(value, tab.unit)}
                      />
                      <Tooltip
                        contentStyle={{ borderRadius: 16, border: '1px solid #dbeafe', boxShadow: '0 18px 48px rgba(31,74,184,0.12)' }}
                        formatter={(value: number) => [formatValue(value, tab.unit), tab.metricLabel ?? barMetricLabel]}
                      />
                      <Bar dataKey="value" fill="url(#chart-bar-gradient)" radius={[18, 18, 18, 18]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {pie ? (
                <div className="rounded-3xl border border-white/60 bg-white/80 p-5 shadow-lg backdrop-blur dark:border-slate-800/60 dark:bg-slate-900/70">
                  <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">类别分布</h3>
                  <div className="mt-3 flex flex-col items-center gap-3 md:flex-row">
                    <div className="h-40 w-full md:w-1/2">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie data={pie} dataKey="value" nameKey="name" innerRadius={48} outerRadius={66} paddingAngle={3} stroke="transparent">
                            {pie.map((entry, index) => (
                              <Cell key={entry.name} fill={palette[index % palette.length]} />
                            ))}
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <ul className="grid flex-1 gap-2 text-xs text-slate-500 dark:text-slate-300">
                      {pie.map((slice, index) => (
                        <li key={slice.name} className="flex items-center gap-2">
                          <span className="inline-flex h-2.5 w-2.5 rounded-full" style={{ backgroundColor: palette[index % palette.length] }} />
                          {slice.name} · {slice.value.toFixed(1)}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : null}
            </section>
          </div>
        </TabsContent>
      ))}
    </Tabs>
  );
}

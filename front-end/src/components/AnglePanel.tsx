import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

type Angle = {
  id: string;
  label: string;
  value: number;
  unit?: string;
  threshold: number;
  description?: string;
  reverse?: boolean;
};

type AnglePanelProps = {
  angles: Angle[];
  className?: string;
};

export function AnglePanel({ angles, className }: AnglePanelProps) {
  return (
    <div className={cn('grid gap-4 md:grid-cols-2', className)}>
      {angles.map((angle) => {
        const unit = angle.unit ?? '°';
        const isNormal = angle.reverse ? angle.value <= angle.threshold : angle.value >= angle.threshold;
        return (
          <Card
            key={angle.id}
            className={cn(
              'rounded-3xl border border-white/50 bg-white/80 shadow-lg backdrop-blur transition dark:border-slate-800/60 dark:bg-slate-900/70',
              !isNormal && 'ring-2 ring-accent/40',
            )}
          >
            <CardHeader className="flex flex-row items-start justify-between">
              <div>
                <CardTitle className="text-base">{angle.label}</CardTitle>
                <p className="text-xs text-slate-400 dark:text-slate-500">推荐阈值 {angle.threshold.toFixed(1)}{unit}</p>
              </div>
              <Badge variant={isNormal ? 'success' : 'danger'}>{isNormal ? '规范' : '待优化'}</Badge>
            </CardHeader>
            <CardContent className="flex items-center justify-between gap-4 text-slate-600 dark:text-slate-300">
              <div>
                <p className="text-3xl font-semibold text-slate-900 dark:text-slate-100">
                  {angle.value.toFixed(1)}
                  {unit}
                </p>
                <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                  {isNormal ? '稳定在目标区间' : '偏离阈值，请重点检查动作'}
                </p>
              </div>
              {angle.description ? (
                <p className="max-w-[12rem] text-xs leading-5 text-slate-500 dark:text-slate-400">{angle.description}</p>
              ) : null}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}


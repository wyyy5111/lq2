import { useNavigate } from 'react-router-dom';
import { Activity, Shield, Target } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const TRAINING_TYPES = [
  {
    id: 'dribbling',
    title: '运球训练',
    description: '分析运球频率、重心控制、关节角度等指标',
    icon: Activity,
    color: 'from-sky-500 to-cyan-500',
    bgColor: 'bg-sky-50/60 hover:bg-sky-100/80 dark:bg-sky-500/10 dark:hover:bg-sky-500/20',
    path: '/coach/training/dribbling',
  },
  {
    id: 'shooting',
    title: '投篮训练',
    description: '分析投篮姿态、出手角度、身体协调性等指标',
    icon: Target,
    color: 'from-orange-500 to-rose-500',
    bgColor: 'bg-orange-50/60 hover:bg-orange-100/80 dark:bg-orange-500/10 dark:hover:bg-orange-500/20',
    path: '/coach/training/shooting',
  },
  {
    id: 'defense',
    title: '防守训练',
    description: '分析防守姿态、重心稳定性、肢体展开程度等指标',
    icon: Shield,
    color: 'from-emerald-500 to-teal-500',
    bgColor: 'bg-emerald-50/60 hover:bg-emerald-100/80 dark:bg-emerald-500/10 dark:hover:bg-emerald-500/20',
    path: '/coach/training/defense',
  },
];

export function TrainingSelection() {
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 sm:px-6 lg:px-8">
      <div className="space-y-2 text-center lg:text-left">
        <h1 className="text-3xl font-semibold text-slate-900 dark:text-slate-100">训练分析系统</h1>
        <p className="text-sm text-slate-500 dark:text-slate-300">请选择训练类型开始视频分析，系统会自动提取关键指标并生成报告。</p>
      </div>

      <div className="grid auto-rows-[1fr] gap-7 sm:grid-cols-2 xl:grid-cols-3">
        {TRAINING_TYPES.map((type) => {
          const Icon = type.icon;
          return (
            <Card
              key={type.id}
              className={cn(
                'group relative flex h-full flex-col overflow-hidden border border-white/60 bg-white/80 p-1 shadow-lg shadow-brand/10 transition hover:-translate-y-1 hover:shadow-brand dark:border-slate-800/60 dark:bg-slate-900/70',
                type.bgColor,
              )}
              onClick={() => navigate(type.path)}
            >
              <CardHeader className="flex flex-1 flex-col justify-between space-y-6">
                <div className={`flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${type.color} text-white shadow-lg shadow-black/10 transition duration-300 group-hover:scale-110`}>
                  <Icon className="h-8 w-8" />
                </div>
                <CardTitle className="text-xl">{type.title}</CardTitle>
                <CardDescription className="text-sm text-slate-500 dark:text-slate-300">{type.description}</CardDescription>
              </CardHeader>
              <CardContent className="mt-auto">
                <Button className="w-full rounded-full" variant="outline">
                  进入分析
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className="rounded-3xl border border-white/60 bg-white/85 shadow-lg backdrop-blur dark:border-slate-800/60 dark:bg-slate-900/70">
        <CardHeader>
          <CardTitle>使用说明</CardTitle>
          <CardDescription>按照以下步骤即可完成视频分析与指标同步。</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
          {[ '选择分析类型（运球 / 投篮 / 防守）', '上传训练视频：支持 MP4 / AVI / MOV 等格式', '系统自动识别姿态并生成骨架标注视频', '播放时即可实时查看指标波动' ].map((step, index) => (
            <div key={step} className="flex items-start gap-3">
              <div className="mt-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-brand text-xs font-semibold text-white">
                {index + 1}
              </div>
              <p>{step}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

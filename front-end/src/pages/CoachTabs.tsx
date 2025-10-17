import { useEffect, useMemo, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { CalendarRange, ClipboardCheck, Megaphone, Users2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { ProfileCard } from '@/components/ProfileCard';
import { ReportBuilder } from '@/components/ReportBuilder';
import { RoleTabsLayout } from '@/components/RoleTabsLayout';
import { TrendCharts } from '@/components/TrendCharts';
import { useAsyncData } from '@/hooks/useAsyncData';
import { getTeamOverview } from '@/lib/api';
import { formatPercent } from '@/utils/format';
import type { TeamMemberSnapshot } from '@/types';
import { TrainingSelection } from './coach/TrainingSelection';
import { Dribbling } from './coach/Dribbling';
import { Defense } from './coach/Defense';
import { Shooting } from './coach/Shooting';

const COACH_TABS = [
  { key: 'training', label: '训练分析', path: '/coach/training', icon: <ClipboardCheck className="h-5 w-5" /> },
  { key: 'team', label: '球队档案', path: '/coach/team', icon: <Users2 className="h-5 w-5" /> },
  { key: 'plan', label: '训练计划', path: '/coach/plan', icon: <CalendarRange className="h-5 w-5" /> },
];

// 训练分析 Tab 下包含动作上传、分析等子路由
function CoachTrainingTab() {
  return (
    <Routes>
      <Route path="/" element={<TrainingSelection />} />
      <Route path="dribbling" element={<Dribbling />} />
      <Route path="defense" element={<Defense />} />
      <Route path="shooting" element={<Shooting />} />
      <Route path="*" element={<Navigate to="/coach/training" replace />} />
    </Routes>
  );
}

function CoachTeamTab() {
  const { data, loading } = useAsyncData(() => getTeamOverview(), []);
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState('锋线');
  const [members, setMembers] = useState<TeamMemberSnapshot[]>([]);

  useEffect(() => {
    if (data?.members) {
      setMembers(data.members);
    }
  }, [data]);

  const handleAdd = () => {
    if (!newName.trim()) return;
    setMembers((prev) => [
      ...prev,
      {
        id: `member-${prev.length + 1}`,
        name: newName.trim(),
        progress: 72 + Math.random() * 8,
        specialization: newRole.trim() || '未分类',
        riskLevel: '低',
      },
    ]);
    setNewName('');
    setNewRole('锋线');
  };

  const riskBadgeClass = (riskLevel: string) => {
    switch (riskLevel) {
      case '高':
        return 'bg-rose-100 text-rose-600';
      case '中':
        return 'bg-amber-100 text-amber-600';
      default:
        return 'bg-emerald-100 text-emerald-600';
    }
  };

  const monthlyTrend = useMemo(
    () => [
      {
        key: 'progress',
        label: '训练完成率',
        unit: '%',
        line: data?.monthlyProgress ?? [],
        summary: '完成率稳步提升，投篮与核心稳定训练的出勤率高于同期平均值。',
        metricLabel: '完成率',
      },
    ],
    [data?.monthlyProgress],
  );

  return (
    <div className="space-y-8" id="coach-team-report">
      <Card className="glass-panel border-none bg-white/80 p-0 dark:bg-slate-900/70">
        <CardContent className="grid gap-6 px-6 py-6 lg:grid-cols-[1.1fr,1fr]">
          {data ? (
            <ProfileCard
              profile={{
                id: 'coach-profile',
                name: '张衡教练',
                age: 35,
                height: 182,
                weight: 78,
                role: 'coach',
                teamName: data.name,
                avatar:
                  'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=facearea&w=120&h=120&q=60',
              }}
              extra={
                <>
                  <p className="font-semibold text-slate-800 dark:text-slate-100">
                    本季进步 {formatPercent(data.progressRate, 1)}
                  </p>
                  <p className="text-xs text-slate-400 dark:text-slate-400">
                    动作规范度 {formatPercent(data.complianceScore, 1)}
                  </p>
                </>
              }
            />
          ) : null}
          <div className="rounded-3xl border border-white/60 bg-white/80 p-5 shadow-sm backdrop-blur dark:border-slate-800/60 dark:bg-slate-900/70">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">风险雷达</h3>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-300">
              定位近期需要重点关注的动作风险，督促康复与专项强化。
            </p>
            <dl className="mt-4 grid grid-cols-3 gap-3 text-sm">
              <div className="rounded-2xl bg-rose-50/80 p-3 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300">
                <dt className="text-xs uppercase tracking-[0.25em]">跌倒/失衡</dt>
                <dd className="mt-1 text-lg font-semibold">{data?.riskSummary.falling ?? 0}%</dd>
              </div>
              <div className="rounded-2xl bg-amber-50/80 p-3 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300">
                <dt className="text-xs uppercase tracking-[0.25em]">肩颈劳损</dt>
                <dd className="mt-1 text-lg font-semibold">{data?.riskSummary.shoulder ?? 0}%</dd>
              </div>
              <div className="rounded-2xl bg-emerald-50/80 p-3 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300">
                <dt className="text-xs uppercase tracking-[0.25em]">膝踝风险</dt>
                <dd className="mt-1 text-lg font-semibold">{data?.riskSummary.knee ?? 0}%</dd>
              </div>
            </dl>
          </div>
        </CardContent>
      </Card>

      <section className="section-shell rounded-3xl border border-white/60 bg-white/80 p-6 shadow-lg backdrop-blur dark:border-slate-800/60 dark:bg-slate-900/70">
        <header className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-lg font-semibold">队员档案管理</h2>
            <p className="text-xs text-slate-500 dark:text-slate-300">快速补充档案信息，追踪训练表现。</p>
          </div>
          <div className="grid gap-3 md:grid-cols-[minmax(0,200px),minmax(0,180px),auto]">
            <Label className="sr-only" htmlFor="member-name">
              队员姓名
            </Label>
            <Input id="member-name" value={newName} onChange={(event) => setNewName(event.target.value)} placeholder="输入队员姓名" />
            <Label className="sr-only" htmlFor="member-role">
              专项
            </Label>
            <Input id="member-role" value={newRole} onChange={(event) => setNewRole(event.target.value)} placeholder="专项位置" />
            <Button className="rounded-full" onClick={handleAdd}>
              添加队员
            </Button>
          </div>
        </header>

        <ScrollArea className="mt-5 max-h-80 rounded-3xl border border-white/60 bg-white/70 p-4 dark:border-slate-800/50 dark:bg-slate-900/60">
          <table className="w-full text-sm text-slate-600 dark:text-slate-200">
            <thead>
              <tr className="text-xs uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500">
                <th className="pb-3 text-left font-medium">队员</th>
                <th className="text-left font-medium">专项</th>
                <th className="text-left font-medium">完成度</th>
                <th className="text-left font-medium">风险等级</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100/70 dark:divide-slate-800/60">
              {(loading ? [] : members).map((member) => (
                <tr key={member.id} className="transition-colors hover:bg-brand/5 dark:hover:bg-brand/10">
                  <td className="py-3 font-medium text-slate-900 dark:text-slate-100">{member.name}</td>
                  <td className="py-3 text-slate-500 dark:text-slate-300">{member.specialization}</td>
                  <td className="py-3 text-slate-500 dark:text-slate-300">{member.progress.toFixed(1)}%</td>
                  <td className="py-3">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${riskBadgeClass(member.riskLevel)}`}>
                      {member.riskLevel}
                    </span>
                  </td>
                </tr>
              ))}
              {loading ? (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-xs text-slate-400">
                    正在加载球队档案...
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </ScrollArea>
      </section>

      <TrendCharts
        tabs={monthlyTrend}
        lineCardTitle="训练完成率走势"
        lineCardSubtitle="监控主要技术模块的完成情况，自动标注关键波动"
        barCardTitle="能力曲线"
        barCardSubtitle="对比近四周训练执行情况"
        barMetricLabel="完成率"
      />

      <div className="flex justify-end">
        <ReportBuilder targetId="coach-team-report" fileName="球队档案综述.pdf" title="教练视角 · 球队档案报告" />
      </div>
    </div>
  );
}

function CoachPlanTab() {
  const [schedule, setSchedule] = useState([
    { id: 'plan-1', date: '周二 19:00', content: '投篮定型 + 核心稳定训练' },
    { id: 'plan-2', date: '周四 18:30', content: '防守滑步 + 低位卡位练习' },
    { id: 'plan-3', date: '周六 09:00', content: '分组对抗 + 动作复盘会议' },
  ]);
  const [message, setMessage] = useState('本周侧重封闭动作定型，请提醒队员录制训练视频供 AI 复盘。');
  const [enableReminder, setEnableReminder] = useState(true);
  const [latestFeedback, setLatestFeedback] = useState<string[]>([]);

  useEffect(() => {
    setLatestFeedback([
      '后卫组：防守滑步配合提升 12%，建议增加核心发力强化练习。',
      '锋线组：篮板卡位时机更精准，注意落地缓冲继续巩固。',
      '全队：体能储备充足，训练后拉伸到位，伤病风险降低。',
    ]);
  }, []);

  const handleAddPlan = () => {
    setSchedule((prev) => [
      ...prev,
      { id: `plan-${prev.length + 1}`, date: '待定', content: '自定义训练计划内容，点击编辑补充细节。' },
    ]);
  };

  return (
    <div className="space-y-8" id="coach-plan-report">
      <section className="section-shell rounded-3xl border border-white/60 bg-white/80 p-6 shadow-lg backdrop-blur dark:border-slate-800/60 dark:bg-slate-900/70">
        <header className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">训练计划日程</h2>
            <p className="text-xs text-slate-500 dark:text-slate-300">结合 AI 分析结果，灵活调整训练重点。</p>
          </div>
          <Button variant="outline" size="sm" className="rounded-full" onClick={handleAddPlan}>
            新增计划
          </Button>
        </header>
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {schedule.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-white/80 bg-white/90 px-4 py-4 shadow-sm transition hover:border-brand/40 hover:shadow-brand dark:border-slate-800/60 dark:bg-slate-900/70"
            >
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{item.date}</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-300">{item.content}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <Card className="section-shell rounded-3xl border border-white/60 bg-white/80 shadow-lg backdrop-blur dark:border-slate-800/60 dark:bg-slate-900/70">
          <CardHeader>
            <CardTitle className="text-base">训练提醒推送</CardTitle>
            <CardDescription className="text-xs">
              自动向家长 / 队员同步训练要点，可附带动作演示视频链接。
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between rounded-2xl bg-slate-100/60 px-4 py-3 text-xs text-slate-500 dark:bg-slate-800/70 dark:text-slate-300">
              <span>启用提醒推送</span>
              <Switch checked={enableReminder} onCheckedChange={setEnableReminder} />
            </div>
            <Textarea value={message} onChange={(event) => setMessage(event.target.value)} rows={4} />
            <Button variant="ghost" size="sm" className="self-end">
              <Megaphone className="mr-2 h-4 w-4" />
              发送训练提醒
            </Button>
          </CardContent>
        </Card>

        <Card className="section-shell rounded-3xl border border-white/60 bg-white/80 shadow-lg backdrop-blur dark:border-slate-800/60 dark:bg-slate-900/70">
          <CardHeader>
            <CardTitle className="text-base">最新训后反馈</CardTitle>
            <CardDescription className="text-xs">
              汇总 AI 评估、教练手动记录及家长反馈，形成完整闭环。
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-200">
              {latestFeedback.length
                ? latestFeedback.map((feedback, index) => (
                    <li key={index} className="rounded-2xl border border-white/60 bg-white/80 px-4 py-3 shadow-sm dark:border-slate-800/60 dark:bg-slate-900/70">
                      {feedback}
                    </li>
                  ))
                : '暂无反馈数据'}
            </ul>
          </CardContent>
        </Card>
      </section>

      <TrendCharts
        tabs={[
          {
            key: 'reminder',
            label: '提醒响应率',
            unit: '%',
            line: [
              { label: 'Week 1', value: 72 },
              { label: 'Week 2', value: 78 },
              { label: 'Week 3', value: 85 },
              { label: 'Week 4', value: 91 },
            ],
            metricLabel: '响应率',
            summary: '提醒响应率持续提升，说明家长与队员对训练目标的配合度不断提高。',
          },
        ]}
        lineCardTitle="提醒响应趋势"
        lineCardSubtitle="展示近四周的提醒触达与反馈情况"
        barCardTitle="提醒触达统计"
        barCardSubtitle="拆分短信、App、课堂重复提醒的触达效果"
        barMetricLabel="触达率"
      />

      <div className="flex justify-end">
        <ReportBuilder targetId="coach-plan-report" fileName="训练计划与提醒执行.pdf" title="训练计划执行报告" />
      </div>
    </div>
  );
}

export default function CoachTabs() {
  const location = useLocation();
  const activeKey = COACH_TABS.find((tab) => location.pathname.startsWith(tab.path))?.key ?? 'training';

  return (
    <RoleTabsLayout
      tabs={COACH_TABS}
      activeKey={activeKey}
      title="动作矫正监测 · 教练工作台"
      subtitle="训练分析 · 球队档案 · 计划提醒"
    >
      <Routes>
        <Route path="training/*" element={<CoachTrainingTab />} />
        <Route path="team" element={<CoachTeamTab />} />
        <Route path="plan" element={<CoachPlanTab />} />
        <Route path="" element={<Navigate to="training" replace />} />
        <Route path="*" element={<Navigate to="training" replace />} />
      </Routes>
    </RoleTabsLayout>
  );
}


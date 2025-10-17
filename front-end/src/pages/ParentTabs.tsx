import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Activity, Brain } from 'lucide-react';
import { AnglePanel } from '@/components/AnglePanel';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { MetricsBar } from '@/components/MetricsBar';
import { ProfileCard } from '@/components/ProfileCard';
import { ReportBuilder } from '@/components/ReportBuilder';
import { RoleTabsLayout } from '@/components/RoleTabsLayout';
import { StatisticCard } from '@/components/StatisticCard';
import { TrendCharts } from '@/components/TrendCharts';
import { VideoPlayerWithOverlay } from '@/components/VideoPlayerWithOverlay';
import { useAsyncData } from '@/hooks/useAsyncData';
import { usePoseSequence } from '@/hooks/usePoseSequence';
import { getProfileByRole, getTrainingSessions } from '@/lib/api';
import { formatMinutes } from '@/utils/format';
import type { TrainingSession } from '@/types';

const POSE_SEQUENCE_URL = '/poses/dribble_sequence.json';

function ParentBasketballTab() {
  const sessionsQuery = useAsyncData(() => getTrainingSessions(), []);
  const focus: TrainingSession | undefined = sessionsQuery.data?.[0];
  const {
    keypoints: poseKeypoints,
    videoRef,
    videoUrl,
    sourceSize,
    isLoading: poseLoading,
    error: poseError,
    currentMetrics,
  } = usePoseSequence(POSE_SEQUENCE_URL);

  const overlayStatus = poseError
    ? `骨架数据加载失败：${poseError}`
    : poseLoading
    ? '骨架数据加载中...'
    : '拖动进度条对齐关键帧，查看规范角度提示。';

  const lastPoint = focus?.points.at(-1);
  const dribbleAvg = focus
    ? focus.points.reduce((acc, item) => acc + item.dribbleFrequency, 0) / focus.points.length
    : 0;

  return (
    <div className="space-y-8" id="parent-basketball-report">
      <div className="grid gap-5 lg:grid-cols-[1.75fr,1fr]">
        <VideoPlayerWithOverlay
          keypoints={poseKeypoints}
          className="overflow-hidden rounded-3xl border border-white/60 bg-slate-900 shadow-xl"
          videoUrl={videoUrl}
          videoRef={videoRef}
          sourceSize={sourceSize}
          overlayFooter={<span className="text-xs text-slate-200">{overlayStatus}</span>}
        />
        <div className="space-y-3">
          <StatisticCard
            label="本次命中率"
            value={lastPoint ? lastPoint.shootingAccuracy.toFixed(1) : '76.5'}
            unit="%"
            trend={{ direction: 'up', value: 5.6, hint: '较上周提升' }}
            caption="命中率稳定提升"
          />
          <StatisticCard
            label="运球频率"
            value={dribbleAvg || 2.3}
            unit="次/秒"
            trend={{ direction: 'flat', value: 0.8, hint: '保持节奏' }}
            caption="频率落在目标区间"
          />
          <Card className="rounded-3xl border border-white/60 bg-white/85 shadow-lg backdrop-blur dark:border-slate-800/60 dark:bg-slate-900/70">
            <CardHeader className="flex items-center gap-2">
              <CardTitle className="text-base">动作风险提示</CardTitle>
            </CardHeader>
            <CardContent className="text-xs leading-5 text-slate-600 dark:text-slate-300">
              AI 检测到部分回合出手前躯干前倾角偏大，建议训练时注意核心收紧，保持肩髋对齐，减少投篮偏左的情况。
            </CardContent>
          </Card>
        </div>
      </div>

      <AnglePanel
        angles={[
          {
            id: 'wrist',
            label: '手腕后仰角',
            value: currentMetrics.wrist_extension_angle ?? 128,
            threshold: 120,
            description: '充分的后仰有助于投篮弧线更柔和。',
          },
          {
            id: 'elbow',
            label: '投篮肘夹角',
            value: currentMetrics.shooting_elbow_angle ?? 94,
            threshold: 88,
            description: '肘部维持在胸前，避免外翻影响指向。',
          },
          {
            id: 'shoulder',
            label: '肩部打开角',
            value: currentMetrics.right_shoulder_angle ?? 78,
            threshold: 75,
            description: '肩部放松展开，利于上肢发力向上。',
          },
          {
            id: 'knee',
            label: '膝关节弯曲',
            value: currentMetrics.right_knee_angle ?? 112,
            threshold: 108,
            description: '下蹲时保留弹性，为起跳提供充足动力。',
          },
        ]}
      />

      <MetricsBar
        items={[
          {
            id: 'frequency',
            label: '节奏变化',
            value: currentMetrics.dribble_frequency ?? 2.4,
            unit: '次/秒',
            trend: 'stable',
          },
          {
            id: 'center',
            label: '重心高度',
            value: (currentMetrics.center_of_mass ?? 0.42) * 100,
            unit: 'cm',
            trend: 'down',
            highlight: true,
          },
          {
            id: 'lean',
            label: '躯干前倾',
            value: (currentMetrics.body_lean ?? 0.18) * 100,
            unit: 'cm',
            trend: 'stable',
          },
        ]}
      />

      <TrendCharts
        tabs={[
          {
            key: 'shooting',
            label: '投篮命中率',
            unit: '%',
            line:
              focus?.points.map((point, index) => ({
                label: `回合 ${index + 1}`,
                value: Number(point.shootingAccuracy.toFixed(1)),
              })) ?? [
                { label: '回合 1', value: 68 },
                { label: '回合 2', value: 74 },
                { label: '回合 3', value: 79 },
                { label: '回合 4', value: 83 },
              ],
            summary: '命中率在最近四个训练回合持续提升，建议保持当前节奏，同时关注出手前的躯干稳定。',
            metricLabel: '命中率',
          },
        ]}
        lineCardSubtitle="查看每个训练回合的表现波动"
        barCardTitle="命中率对比"
        barCardSubtitle="对比同阶段其他训练日的表现"
      />

      <div className="flex justify-end">
        <ReportBuilder targetId="parent-basketball-report" fileName="训练表现分析.pdf" title="家长视角 · 训练表现分析" />
      </div>
    </div>
  );
}

function ParentProfileTab() {
  const profileQuery = useAsyncData(() => getProfileByRole('parent'), []);
  const profile = profileQuery.data;
  const suggestions = [
    '保持每周 2 次核心力量练习，巩固投篮稳定性。',
    '晚上 23:00 前休息，确保次日训练精神充沛。',
    '多饮水并补充优质碳水，改善训练后恢复体验。',
  ];

  return (
    <div className="space-y-8" id="parent-profile-report">
      {profile ? (
        <ProfileCard
          profile={{
            id: profile.id,
            name: profile.name,
            age: profile.age,
            height: profile.height,
            weight: profile.weight,
            role: profile.role,
            className: profile.className,
            avatar: profile.avatar,
          }}
        />
      ) : null}

      <Card className="rounded-3xl border border白/60 bg-white/85 shadow-lg backdrop-blur dark:border-slate-800/60 dark:bg-slate-900/70">
        <CardHeader>
          <CardTitle>周训练概况</CardTitle>
          <CardDescription>根据教练端上报与 AI 评估生成的汇总信息。</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-4">
          <StatisticCard label="本周训练时长" value={formatMinutes(186)} caption="较上周减少" trend={{ direction: 'down', value: 8.6 }} />
          <StatisticCard label="专项命中率" value={82} unit="%" caption="突破训练效果明显" trend={{ direction: 'up', value: 6.4 }} />
          <StatisticCard label="异常提醒" value={3} unit="次" caption="均为轻微动作偏差" trend={{ direction: 'down', value: 21.4 }} />
          <StatisticCard label="睡眠达标" value={92} unit="%" caption="建议保持" trend={{ direction: 'up', value: 4.1 }} />
        </CardContent>
      </Card>

      <Card className="rounded-3xl border border-white/60 bg-white/85 shadow-lg backdrop-blur dark:border-slate-800/60 dark:bg-slate-900/70">
        <CardHeader>
          <CardTitle>训练建议</CardTitle>
          <CardDescription>结合动作分析与作息记录生成的个性化提示。</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
          {suggestions.map((item, index) => (
            <div key={item} className="flex items-start gap-2">
              <span className="mt-1 inline-flex h-5 w-5 items-center justify-center rounded-full bg-brand/10 text-xs font-semibold text-brand">
                {index + 1}
              </span>
              <p>{item}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      <TrendCharts
        tabs={[
          {
            key: 'quarter',
            label: '季度命中率',
            unit: '%',
            line: [
              { label: 'Q1', value: 68 },
              { label: 'Q2', value: 74 },
              { label: 'Q3', value: 82 },
              { label: 'Q4', value: 88 },
            ],
            summary: '命中率随季度呈稳定增长，攻防训练的协调性逐步提升。',
            metricLabel: '命中率',
          },
          {
            key: 'focus',
            label: '专项完成度',
            unit: '%',
            line: [
              { label: '动作定型', value: 86 },
              { label: '投篮效率', value: 78 },
              { label: '核心稳定', value: 82 },
              { label: '灵活性', value: 75 },
            ],
            summary: '核心稳定模块表现突出，灵活性训练仍有提升空间，可增加动态拉伸环节。',
            metricLabel: '完成度',
          },
        ]}
        lineCardTitle="能力提升曲线"
        lineCardSubtitle="展示近四个季度的关键指标变化"
        barCardTitle="专项完成对比"
        barCardSubtitle="横向对比当前重点专项的达成状况"
      />

      <div className="flex justify-end">
        <ReportBuilder targetId="parent-profile-report" fileName="家长成长档案.pdf" title="家长视角 · 成长档案报告" />
      </div>
    </div>
  );
}

const PARENT_TABS = [
  { key: 'basketball', label: '训练表现', path: '/parent/basketball', icon: <Activity className="h-5 w-5" /> },
  { key: 'profile', label: '成长档案', path: '/parent/profile', icon: <Brain className="h-5 w-5" /> },
];

export default function ParentTabs() {
  const location = useLocation();
  const activeKey = PARENT_TABS.find((tab) => location.pathname.startsWith(tab.path))?.key ?? 'basketball';

  return (
    <RoleTabsLayout tabs={PARENT_TABS} activeKey={activeKey} title="家庭陪伴工作台" subtitle="训练表现 · 成长档案 · 反馈建议">
      <Routes>
        <Route path="basketball" element={<ParentBasketballTab />} />
        <Route path="profile" element={<ParentProfileTab />} />
        <Route path="" element={<Navigate to="basketball" replace />} />
        <Route path="*" element={<Navigate to="basketball" replace />} />
      </Routes>
    </RoleTabsLayout>
  );
}

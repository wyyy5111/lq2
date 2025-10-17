import { TrainingAnalysisPage } from './TrainingAnalysisPage';

const DEFENSE_METRIC_LABELS = {
  defense_center_fluctuation: '重心波动(cm)',
  arm_spread_ratio: '手臂展开比',
  arm_spread_distance: '手臂展开距离(cm)',
  leg_spread_ratio: '步幅展开比',
  leg_spread_distance: '步幅展开距离(cm)',
  defense_knee_angle: '防守膝角度',
  body_balance: '身体平衡指数',
};

const DEFENSE_METRIC_GUIDE = [
  { key: 'defense_center_fluctuation', label: '重心波动', range: '≤ 15 cm', tip: '重心越稳定，防守移动越高效。' },
  { key: 'arm_spread_distance', label: '手臂展开', range: '40 ~ 80 cm', tip: '保持手臂张开，扩大防守范围。' },
  { key: 'leg_spread_distance', label: '步幅间距', range: '30 ~ 60 cm', tip: '合理步幅有助于横向滑步。' },
  { key: 'defense_knee_angle', label: '膝关节角度', range: '95° ~ 130°', tip: '保持下蹲姿势，增强启动爆发力。' },
  { key: 'body_balance', label: '身体平衡', range: '0.7 ~ 1.0', tip: '平衡指数越高，抗冲击能力越强。' },
];

export function Defense() {
  return (
    <TrainingAnalysisPage
      trainingType="defense"
      title="防守训练分析"
      heroBadge="防守对抗"
      intro="综合分析防守姿态、步幅与重心稳定性，提升防守效率。"
      metricLabels={DEFENSE_METRIC_LABELS}
      metricGuide={DEFENSE_METRIC_GUIDE}
      videoSummary="防守动作分析视频"
    />
  );
}

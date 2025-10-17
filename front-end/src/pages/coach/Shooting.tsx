import { TrainingAnalysisPage } from './TrainingAnalysisPage';

const SHOOTING_METRIC_LABELS = {
  shooting_elbow_angle: '投篮手肘角度',
  shooting_support_elbow_angle: '支撑手肘角度',
  wrist_extension_angle: '腕部后仰角度',
  upper_arm_body_angle: '上臂-躯干夹角',
  shooting_release_height: '出手高度 (cm)',
  shooting_body_alignment: '躯干对齐度',
  hand_coordination: '双手协调度',
};

const SHOOTING_METRIC_GUIDE = [
  { key: 'shooting_elbow_angle', label: '投篮手肘角度', range: '88° ~ 105°', tip: '肘尖指向篮筐，保持稳定出手线。' },
  { key: 'shooting_support_elbow_angle', label: '支撑手肘角度', range: '75° ~ 110°', tip: '支撑手轻托球体，避免干扰出手。' },
  { key: 'wrist_extension_angle', label: '腕部后仰角度', range: '115° ~ 170°', tip: '充分后仰利于抛物线更柔和。' },
  { key: 'upper_arm_body_angle', label: '上臂-躯干夹角', range: '35° ~ 75°', tip: '形成稳定的“L”，保证力量垂直向上。' },
  { key: 'shooting_release_height', label: '出手高度', range: '188 ~ 228 cm', tip: '出手点越高越不易被干扰。' },
  { key: 'shooting_body_alignment', label: '躯干对齐度', range: '86° ~ 94°', tip: '肩髋脚同轴，提升命中稳定性。' },
  { key: 'hand_coordination', label: '双手协调度', range: '0.65 ~ 1.0', tip: '双手分工明确，出手更干净。' },
];

export function Shooting() {
  return (
    <TrainingAnalysisPage
      trainingType="shooting"
      title="投篮训练分析"
      heroBadge="投篮效率"
      intro="聚焦出手动作的规范性、协调性与命中率表现，辅助制定投篮专项训练计划。"
      metricLabels={SHOOTING_METRIC_LABELS}
      metricGuide={SHOOTING_METRIC_GUIDE}
      videoSummary="投篮动作分析视频"
    />
  );
}

import { TrainingAnalysisPage } from './TrainingAnalysisPage';

const DRIBBLING_METRIC_LABELS = {
  dribble_frequency: '运球频率(次/秒)',
  center_of_mass: '重心高度(cm)',
  left_wrist_angle: '左手腕角度',
  right_wrist_angle: '右手腕角度',
  left_elbow_angle: '左肘角度',
  right_elbow_angle: '右肘角度',
  left_shoulder_angle: '左肩角度',
  right_shoulder_angle: '右肩角度',
  left_knee_angle: '左膝角度',
  right_knee_angle: '右膝角度',
};

const DRIBBLING_METRIC_GUIDE = [
  { key: 'dribble_frequency', label: '运球频率', range: '1.6 ~ 3.0 次/秒', tip: '保持节奏稳定，节奏变化不超过 ±0.4。' },
  { key: 'center_of_mass', label: '重心高度', range: '90 ~ 98 cm', tip: '重心越稳定越利于变向与启动。' },
  { key: 'left_wrist_angle', label: '左手腕角度', range: '75° ~ 115°', tip: '手腕发力柔和，保证球的控制。' },
  { key: 'right_wrist_angle', label: '右手腕角度', range: '75° ~ 115°', tip: '保持手腕松弛，提高控球感知。' },
  { key: 'left_knee_angle', label: '左膝角度', range: '100° ~ 135°', tip: '下蹲幅度适中，有助于爆发。' },
  { key: 'right_knee_angle', label: '右膝角度', range: '100° ~ 135°', tip: '左右膝角接近，保持对称。' },
];

export function Dribbling() {
  return (
    <TrainingAnalysisPage
      trainingType="dribbling"
      title="运球训练分析"
      heroBadge="控球能力"
      intro="通过运球频率、重心高度、手腕控制等维度，全面评估控球稳定性。"
      metricLabels={DRIBBLING_METRIC_LABELS}
      metricGuide={DRIBBLING_METRIC_GUIDE}
      videoSummary="运球动作分析视频"
    />
  );
}

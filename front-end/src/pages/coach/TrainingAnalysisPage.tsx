import { useState } from 'react';
import { ArrowLeft, Brain, Send, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { VideoUpload } from '@/components/VideoUpload';
import { LiveMetricsDisplay } from '@/components/LiveMetricsDisplay';
import { TrainingReportComponent } from '@/components/TrainingReport';
import { StudentSelector } from '@/components/StudentSelector';
import { useToast } from '@/components/ui/use-toast';
import { analyzeWithAI, generateTrainingReport, getAnalysisResult, getVideoUrl, sendReportToParent } from '@/lib/api';
import type { AIAnalysisResponse, MetricsFrame } from '@/lib/api';

export type MetricGuideItem = {
  key: string;
  label: string;
  range: string;
  tip: string;
};

interface TrainingAnalysisConfig {
  trainingType: 'shooting' | 'dribbling' | 'defense';
  title: string;
  heroBadge?: string;
  intro: string;
  metricLabels: Record<string, string>;
  metricGuide: MetricGuideItem[];
  videoSummary: string;
}

export function TrainingAnalysisPage({
  trainingType,
  title,
  heroBadge = '智能动作识别引擎',
  intro,
  metricLabels,
  metricGuide,
  videoSummary,
}: TrainingAnalysisConfig) {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [taskId, setTaskId] = useState<string | null>(null);
  const [metricsData, setMetricsData] = useState<MetricsFrame[]>([]);
  const [videoUrl, setVideoUrl] = useState('');
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysisResponse | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<{ id: string; name: string; parentId: string } | null>(null);
  const [reportId, setReportId] = useState<string | null>(null);
  const [sendingReport, setSendingReport] = useState(false);

  const handleUploadComplete = async (completedTaskId: string) => {
    setTaskId(completedTaskId);
    setShowReport(false);

    try {
      const result = await getAnalysisResult(completedTaskId);
      const metrics = result.metrics ?? [];

      setMetricsData(metrics);
      setVideoUrl(getVideoUrl(completedTaskId));

      if (!metrics.length) {
        toast({ title: '数据缺失', description: '未识别到有效动作，请确认视频清晰度后重新上传。' });
        return;
      }

      await performAIAnalysis(metrics);
    } catch (error) {
      console.error('获取分析结果失败:', error);
      toast({ title: '分析失败', description: '获取分析结果失败，请稍后重试。' });
    }
  };

  const performAIAnalysis = async (metrics: MetricsFrame[]) => {
    setAnalyzing(true);
    try {
      const analysisResult = await analyzeWithAI({ trainingType, metrics, videoSummary });
      setAiAnalysis(analysisResult);
    } catch (error) {
      console.error('AI 分析失败:', error);
      toast({ title: 'AI 分析失败', description: 'AI 分析暂不可用，已切换为模拟结果。' });
      setAiAnalysis({
        summary: 'AI 服务暂不可用，请稍后重试或联系技术支持。',
        suggestions: ['请稍后重试，或检查网络连接'],
        improvementAreas: ['暂无法获取针对性改进建议'],
        strengths: ['保持画面清晰能够显著提升识别准确率'],
        overallScore: 0,
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSendReportToParent = async () => {
    if (!selectedStudent || !aiAnalysis) {
      toast({ title: '请选择学员', description: '请先选择要发送报告的学员。' });
      return;
    }

    setSendingReport(true);
    try {
      let currentReportId = reportId;
      if (!currentReportId) {
        const report = await generateTrainingReport(
          selectedStudent.id,
          selectedStudent.name,
          trainingType,
          aiAnalysis,
          metricsData,
        );
        currentReportId = report.id;
        setReportId(currentReportId);
      }

      await sendReportToParent(currentReportId, selectedStudent.parentId);
      toast({ title: '发送成功', description: `训练报告已发送给 ${selectedStudent.name} 的家长。` });
    } catch (error) {
      console.error('发送报告失败:', error);
      toast({ title: '发送失败', description: '发送报告失败，请稍后重试。' });
    } finally {
      setSendingReport(false);
    }
  };

  return (
    <div className="min-h-screen space-y-10 bg-[#05060f] px-4 py-8 md:px-10">
      <section className="relative overflow-hidden rounded-3xl border border-cyan-500/30 bg-slate-900/80 shadow-2xl shadow-cyan-500/20 backdrop-blur">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-24 -right-16 h-64 w-64 rounded-full border border-cyan-500/20 bg-cyan-500/10 blur-2xl" />
          <div className="absolute -bottom-32 -left-24 h-72 w-72 rounded-full border border-purple-500/20 bg-purple-500/10 blur-2xl" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(14,165,233,0.18),_transparent_55%)]" />
        </div>
        <div className="relative grid gap-8 p-8 md:grid-cols-[auto,1fr] md:items-end">
          <div className="flex flex-col gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/coach/training')}
              className="w-fit gap-2 rounded-full border border-cyan-500/40 bg-cyan-500/10 text-cyan-300 hover:bg-cyan-500/20"
            >
              <ArrowLeft className="h-4 w-4" /> 返回训练选择
            </Button>
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-400/10 px-3 py-1 text-xs text-cyan-200">
                <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
                {heroBadge}
              </span>
              <h1 className="mt-4 text-3xl font-bold text透明 md:text-4xl bg-gradient-to-r from-cyan-200 via-sky-300 to-purple-300 bg-clip-text">
                {title}
              </h1>
              <p className="mt-2 max-w-3xl text-sm text-cyan-200/80 md:text-base">{intro}</p>
            </div>
          </div>
          {aiAnalysis && (
            <div className="flex items-center justify-end gap-3 rounded-2xl border border-emerald-400/40 bg-emerald-400/10 px-6 py-4 text-emerald-200">
              <Brain className="h-6 w-6" />
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-emerald-200/70">即时AI评分</p>
                <p className="text-3xl font-semibold">{aiAnalysis.overallScore} / 100</p>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="relative overflow-hidden rounded-3xl border border-purple-500/30 bg-slate-900/85 p-8 shadow-2xl shadow-purple-500/20 backdrop-blur">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(236,72,153,0.12),_transparent_60%)]" />
        </div>
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-transparent bg-gradient-to-r from-purple-200 to-pink-200 bg-clip-text">核心指标导览</h2>
            <p className="mt-1 text-sm text-purple-100/70">结合平台训练数据，建议将动作节奏维持在以下区间中。</p>
          </div>
          <div className="rounded-2xl border border-orange-500/40 bg-gradient-to-r from-orange-500/10 to-pink-500/10 px-4 py-2 text-xs text-orange-200">
            💡 若实时面板标记“待纠正”，建议暂停视频并拖动进度条定位问题帧。
          </div>
        </div>
        <div className="relative mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {metricGuide.map((item) => (
            <article
              key={item.key}
              className="group relative overflow-hidden rounded-2xl border border-cyan-400/30 bg-gradient-to-br from-slate-800/60 via-slate-900/60 to-slate-950/80 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-cyan-300/60 hover:shadow-lg hover:shadow-cyan-500/25"
            >
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-cyan-500/15 via透明 to-slate-950/60 opacity-0 transition-opacity group-hover:opacity-100" />
              <div className="relative flex flex-col gap-3">
                <div className="flex items-center justify-between text-sm text-cyan-200">
                  <span className="font-medium">{item.label}</span>
                  <span className="rounded-full border border-orange-400/40 bg-orange-500/10 px-2 py-1 text-xs font-semibold text-orange-200">
                    {item.range}
                  </span>
                </div>
                <p className="text-xs text-slate-400">{item.tip}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {!taskId ? (
        <section className="relative overflow-hidden rounded-3xl border border-cyan-500/30 bg-slate-900/80 p-6 shadow-xl shadow-cyan-500/20 backdrop-blur">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(14,165,233,0.12),_transparent_65%)]" />
          <div className="relative">
            <VideoUpload onUploadComplete={handleUploadComplete} trainingType={trainingType} />
          </div>
        </section>
      ) : (
        <section className="space-y-8">
          {analyzing && (
            <div className="flex items-center gap-4 rounded-2xl border border-blue-500/40 bg-blue-500/10 p-4 text-blue-200">
              <Brain className="h-5 w-5 animate-pulse" />
              <div>
                <p className="text-sm font-medium">AI 正在分析视频...</p>
                <p className="text-xs text-blue-100/80">请稍候，通常需要数秒钟时间。</p>
              </div>
            </div>
          )}

          {aiAnalysis && !showReport && (
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr),minmax(0,0.8fr)]">
              <div className="relative overflow-hidden rounded-3xl border border-blue-500/40 bg-gradient-to-br from-blue-500/15 via-indigo-500/15 to-slate-900/80 p-6 shadow-xl shadow-blue-500/20 backdrop-blur">
                <div className="absolute inset-0 rounded-3xl border border-blue-400/20" />
                <div className="relative space-y-4">
                  <div className="flex items-center gap-2 text-blue-200">
                    <Brain className="h-4 w-4" />
                    <p className="text-sm font-semibold uppercase tracking-[0.3em] text-blue-200/80">AI 智能分析</p>
                  </div>
                  <p className="text-sm text-blue-100/90">{aiAnalysis.summary}</p>
                  <Button
                    onClick={() => setShowReport(true)}
                    size="sm"
                    className="w-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:from-blue-400 hover:to-purple-400"
                  >
                    查看详细报告
                  </Button>
                </div>
              </div>

              <div className="relative overflow-hidden rounded-3xl border border-cyan-500/40 bg-slate-900/80 p-6 shadow-xl shadow-cyan-500/20 backdrop-blur">
                <div className="relative space-y-4">
                  <div className="flex items-center gap-2 text-cyan-200">
                    <Sparkles className="h-4 w-4" />
                    <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-200/70">同步家长</p>
                  </div>
                  <StudentSelector
                    value={selectedStudent?.id}
                    onValueChange={(_, student) => setSelectedStudent(student)}
                    placeholder="选择学员"
                    variant="neon"
                  />
                  <Button
                    onClick={handleSendReportToParent}
                    disabled={!selectedStudent || sendingReport}
                    className="w-full gap-2 rounded-full border border-cyan-400/40 bg-cyan-500/20 text-cyan-100 hover:bg-cyan-500/30"
                  >
                    <Send className="h-4 w-4" />
                    {sendingReport ? '发送中...' : '发送到家长端'}
                  </Button>
                </div>
              </div>
            </div>
          )}

          <div className="relative overflow-hidden rounded-3xl border border-blue-500/30 bg-slate-900/85 p-6 shadow-2xl shadow-blue-500/20 backdrop-blur">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(59,130,246,0.12),_transparent_70%)]" />
            <div className="relative">
              <LiveMetricsDisplay
                videoUrl={videoUrl}
                metricsData={metricsData}
                metricLabels={metricLabels}
                trainingType={trainingType}
              />
            </div>
          </div>

          {showReport && aiAnalysis && (
            <div className="relative overflow-hidden rounded-3xl border border-purple-500/40 bg-slate-900/85 p-6 shadow-2xl shadow-purple-500/25 backdrop-blur">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(168,85,247,0.15),_transparent_65%)]" />
              <div className="relative space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-transparent bg-gradient-to-r from-purple-200 to-pink-200 bg-clip-text">训练分析报告</h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="rounded-full border border-purple-500/30 text-purple-200 hover:bg-purple-500/20"
                    onClick={() => setShowReport(false)}
                  >
                    返回实时分析
                  </Button>
                </div>
                <TrainingReportComponent trainingType={trainingType} metrics={metricsData} aiAnalysis={aiAnalysis} />
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

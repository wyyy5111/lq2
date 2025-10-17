import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { StudentSelector } from '@/components/StudentSelector';
import {
  type AIAnalysisResponse,
  type TrainingReport,
  generateTrainingReport,
  sendReportToParent,
  type MetricsFrame,
} from '@/lib/api';
import { Download, Send, CheckCircle, AlertCircle, TrendingUp, TrendingDown, Target } from 'lucide-react';

interface TrainingReportProps {
  trainingType: 'shooting' | 'dribbling' | 'defense';
  metrics: MetricsFrame[];
  aiAnalysis: AIAnalysisResponse;
}

interface Student {
  id: string;
  name: string;
  parentId: string;
}

const TRAINING_LABEL: Record<TrainingReportProps['trainingType'], string> = {
  shooting: 'Shooting Training',
  dribbling: 'Dribbling Training',
  defense: 'Defense Training',
};

const SCORE_BADGE: Record<'high' | 'medium' | 'low', string> = {
  high: 'bg-emerald-100 text-emerald-700',
  medium: 'bg-amber-100 text-amber-700',
  low: 'bg-rose-100 text-rose-700',
};

const getScoreTone = (score: number): 'high' | 'medium' | 'low' => {
  if (score >= 80) return 'high';
  if (score >= 60) return 'medium';
  return 'low';
};

export function TrainingReportComponent({ trainingType, metrics, aiAnalysis }: TrainingReportProps) {
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [report, setReport] = useState<TrainingReport | null>(null);
  const [generating, setGenerating] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendStatus, setSendStatus] = useState<{ success: boolean; message: string } | null>(null);

  const handleGenerateReport = async () => {
    if (!selectedStudent) return;
    setGenerating(true);
    try {
      const newReport = await generateTrainingReport(selectedStudent.id, selectedStudent.name, trainingType, aiAnalysis, metrics);
      setReport(newReport);
      setSendStatus(null);
    } catch (error) {
      console.error('generate report failed:', error);
      setSendStatus({ success: false, message: 'Unable to generate report. Please try again later.' });
    } finally {
      setGenerating(false);
    }
  };

  const handleSendToParent = async () => {
    if (!report || !selectedStudent) return;
    setSending(true);
    try {
      const result = await sendReportToParent(report.id, selectedStudent.parentId);
      setSendStatus(result);
      if (result.success) {
        setReport({ ...report, sentToParent: true });
      }
    } catch (error) {
      console.error('send report failed:', error);
      setSendStatus({ success: false, message: 'Failed to send report. Please try again later.' });
    } finally {
      setSending(false);
    }
  };

  const handleDownloadReport = () => {
    if (!report) return;
    const lines = [
      `${TRAINING_LABEL[trainingType]} Report`,
      `Student: ${report.studentName}`,
      `Generated at: ${new Date(report.timestamp).toLocaleString()}`,
      '',
      `Overall score: ${report.analysisResult.overallScore}`,
      '',
      'Summary:',
      report.analysisResult.summary,
      '',
      'Strengths:',
      ...report.analysisResult.strengths.map((item) => `· ${item}`),
      '',
      'Areas to improve:',
      ...report.analysisResult.improvementAreas.map((item) => `· ${item}`),
      '',
      'Suggestions:',
      ...report.analysisResult.suggestions.map((item) => `· ${item}`),
    ];
    const reportContent = lines.join('\n');
    const blob = new Blob([reportContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${report.studentName}-${TRAINING_LABEL[trainingType]}-Report.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <Card className="rounded-3xl border border-white/60 bg-white/85 shadow-lg backdrop-blur dark:border-slate-800/60 dark:bg-slate-900/70">
        <CardHeader>
          <CardTitle className="text-lg">AI Summary · {TRAINING_LABEL[trainingType]}</CardTitle>
          <CardDescription>Key insights generated automatically from the uploaded training video.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-slate-600 dark:text-slate-300">
          <div className="flex items-center justify-between rounded-2xl border border-white/60 bg-white/80 px-4 py-3 dark:border-slate-800/60 dark:bg-slate-900/70">
            <div className="flex items-center gap-2 text-slate-700 dark:text-slate-100">
              <Target className="h-5 w-5 text-brand" />
              <span className="font-semibold">Overall score</span>
            </div>
            <Badge className={SCORE_BADGE[getScoreTone(aiAnalysis.overallScore)]}>{aiAnalysis.overallScore}</Badge>
          </div>

          <div>
            <h4 className="font-medium text-slate-800 dark:text-slate-100">Summary</h4>
            <p className="mt-2 leading-relaxed text-slate-600 dark:text-slate-300">{aiAnalysis.summary}</p>
          </div>

          <Separator />

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <h4 className="mb-2 flex items-center gap-2 font-medium text-emerald-600 dark:text-emerald-300">
                <TrendingUp className="h-4 w-4" /> Strengths
              </h4>
              <ul className="space-y-1 text-sm">
                {aiAnalysis.strengths.map((strength, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-emerald-500">·</span>
                    <span>{strength}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="mb-2 flex items-center gap-2 font-medium text-rose-600 dark:text-rose-300">
                <TrendingDown className="h-4 w-4" /> Needs attention
              </h4>
              <ul className="space-y-1 text-sm">
                {aiAnalysis.improvementAreas.map((area, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-rose-500">·</span>
                    <span>{area}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div>
            <h4 className="mb-2 font-medium text-slate-800 dark:text-slate-100">Suggested actions</h4>
            <ul className="space-y-1 text-sm">
              {aiAnalysis.suggestions.map((suggestion, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-brand">·</span>
                  <span>{suggestion}</span>
                </li>
              ))}
            </ul>
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-3xl border border-white/60 bg-white/80 shadow-lg backdrop-blur dark:border-slate-800/60 dark:bg-slate-900/70">
        <CardHeader>
          <CardTitle className="text-base">Generate & share report</CardTitle>
          <CardDescription>Select a student to build a report and notify parents automatically.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <StudentSelector value={selectedStudent?.id} onValueChange={(_, student) => setSelectedStudent(student)} placeholder="Select student" />

          <div className="flex flex-col gap-3 sm:flex-row">
            <Button onClick={handleGenerateReport} disabled={!selectedStudent || generating} className="flex-1">
              {generating ? 'Generating...' : 'Generate report'}
            </Button>
            {report && (
              <>
                <Button variant="outline" onClick={handleDownloadReport} className="flex items-center gap-2">
                  <Download className="h-4 w-4" />
                  Download
                </Button>
                <Button onClick={handleSendToParent} disabled={sending || report.sentToParent} className="flex items-center gap-2">
                  {sending ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Sending...
                    </>
                  ) : report.sentToParent ? (
                    <>
                      <CheckCircle className="h-4 w-4" /> Sent
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Send to parent
                    </>
                  )}
                </Button>
              </>
            )}
          </div>

          {sendStatus && (
            <div
              className={`flex items-center gap-2 rounded-2xl border px-3 py-2 text-sm ${
                sendStatus.success
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-rose-200 bg-rose-50 text-rose-700'
              }`}
            >
              {sendStatus.success ? <CheckCircle className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
              <span>{sendStatus.message}</span>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}


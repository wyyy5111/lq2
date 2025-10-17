import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { StudentProfile } from '@/types';

const ROLE_COPY: Record<StudentProfile['role'], { specialty: string; goal: string }> = {
  parent: {
    specialty: '关注体态与动作连贯性，擅长提供家庭训练反馈。',
    goal: '帮助孩子建立良好习惯与自我监控意识，巩固课堂成果。',
  },
  coach: {
    specialty: '擅长拆解动作细节，制定个性化训练节奏。',
    goal: '稳定队伍竞技水平，持续提升专项能力与身体功能。',
  },
};

const FALLBACK_COPY = {
  specialty: '具备多角色协作经验，关注长期成长曲线。',
  goal: '通过结构化数据和及时反馈，打造安全高效的成长闭环。',
};

export function ProfileCard({ profile, extra }: { profile: StudentProfile; extra?: React.ReactNode }) {
  const copy = ROLE_COPY[profile.role] ?? FALLBACK_COPY;

  return (
    <Card className="glass-panel border border-white/50 bg-white/80 shadow-lg dark:border-slate-800/60 dark:bg-slate-900/70">
      <CardHeader className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          {profile.avatar ? (
            <img src={profile.avatar} alt={profile.name} className="h-16 w-16 rounded-2xl object-cover shadow-brand" />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand/15 text-xl font-semibold text-brand">
              {profile.name?.charAt(0) ?? '队'}
            </div>
          )}
          <div>
            <CardTitle>{profile.name}</CardTitle>
            <p className="text-xs text-slate-500 dark:text-slate-300">
              {profile.role === 'parent' ? '家长视角' : '教练视角'} · {profile.className ?? profile.teamName ?? '未分配班组'}
            </p>
            <p className="mt-2 text-xs text-slate-400">
              年龄 {profile.age} 岁 · 身高 {profile.height}cm · 体重 {profile.weight}kg
            </p>
          </div>
        </div>
        {extra ? <div className="text-right text-xs text-slate-500">{extra}</div> : null}
      </CardHeader>

      <CardContent className="mt-0 grid gap-3 text-sm text-slate-600 dark:text-slate-300 md:grid-cols-2">
        <div className="rounded-2xl border border-brand/10 bg-brand/5 px-4 py-3">
          <p className="text-xs uppercase tracking-[0.25em] text-brand-dark">优势特长</p>
          <p className="mt-1 leading-relaxed">{copy.specialty}</p>
        </div>
        <div className="rounded-2xl border border-slate-200/70 bg-white/70 px-4 py-3 dark:border-slate-800/60 dark:bg-slate-900/50">
          <p className="text-xs uppercase tracking-[0.25em] text-slate-400">阶段目标</p>
          <p className="mt-1 leading-relaxed">{copy.goal}</p>
        </div>
      </CardContent>
    </Card>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useAuthStore } from '@/store/auth';
import { useTheme } from '@/components/theme-provider';
import type { UserRole } from '@/types';

const DEMO_ACCOUNTS: Array<{ username: string; password: string; role: UserRole; name: string; description: string }> = [
  {
    username: 'parent001',
    password: '123456',
    role: 'parent',
    name: '家长体验账号',
    description: '查看孩子训练数据、成长报告与阶段建议。',
  },
  {
    username: 'coach001',
    password: '123456',
    role: 'coach',
    name: '教练体验账号',
    description: '上传训练视频、生成动作分析与训练计划。',
  },
];

const HERO_FEATURES = [
  {
    title: 'AI 动作矫正',
    desc: '接入姿态分析，识别核心动作并生成规范对齐建议。',
  },
  {
    title: '数据驱动训练',
    desc: '自动沉淀指标趋势，提供个性化报告与协同反馈。',
  },
  {
    title: '家校共育闭环',
    desc: '家长、教练、教师多角色联动，构建安全成长体系。',
  },
];

export default function LoginPage() {
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const login = useAuthStore((state) => state.login);
  const user = useAuthStore((state) => state.user);
  const [username, setUsername] = useState('parent001');
  const [password, setPassword] = useState('123456');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const heroCopy = useMemo(
    () =>
      user?.role === 'coach'
        ? '欢迎回到动作矫正训练监控平台'
        : '欢迎体验青少年篮球训练协同系统',
    [user],
  );

  useEffect(() => {
    if (user) {
      const redirect = user.role === 'parent' ? '/parent/basketball' : '/coach/training';
      navigate(redirect, { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setLoading(true);
    const result = await login(username, password);
    setLoading(false);
    if (!result.success) {
      setError(result.message ?? '登录失败，请检查账号或密码。');
      return;
    }
    const matched = DEMO_ACCOUNTS.find((item) => item.username === username);
    if (matched) {
      const redirect = matched.role === 'parent' ? '/parent/basketball' : '/coach/training';
      navigate(redirect, { replace: true });
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 px-4 py-10 text-slate-900 dark:bg-slate-950 dark:text-slate-100 md:px-10">
      <span className="pointer-events-none absolute -left-10 -top-16 h-64 w-64 animate-float-soft rounded-full bg-brand/15 blur-3xl md:h-96 md:w-96" />
      <span className="pointer-events-none absolute -right-24 bottom-0 h-72 w-72 animate-float-soft rounded-full bg-brand/10 blur-[120px] md:h-[420px] md:w-[420px]" />

      <div className="relative z-10 grid w-full max-w-6xl items-center gap-10 lg:grid-cols-[1.15fr,1fr]">
        <div className="space-y-8">
          <div className="space-y-5">
            <p className="metric-chip inline-flex items-center gap-2 bg-brand/15 text-brand-dark shadow-sm shadow-brand/10">
              {heroCopy}
            </p>
            <h1 className="max-w-xl text-3xl font-semibold leading-tight md:text-4xl">
              以数据驱动训练，以协同守护成长
            </h1>
            <p className="max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-300">
              平台聚焦青少年竞技训练场景，整合动作捕捉、合规评估、周报生成与家校通知，帮助每一位教练、家长、教师精准了解训练状态。
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {HERO_FEATURES.map((feature) => (
              <div
                key={feature.title}
                className="section-shell h-full rounded-2xl border border-white/60 bg-white/80 p-5 text-sm shadow-lg backdrop-blur dark:border-slate-800/60 dark:bg-slate-900/70"
              >
                <h2 className="text-sm font-semibold text-brand-dark">{feature.title}</h2>
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-300">{feature.desc}</p>
              </div>
            ))}
          </div>

          <div className="section-shell space-y-4 rounded-3xl border border-white/50 bg-white/75 p-6 shadow-brand backdrop-blur dark:border-slate-800/60 dark:bg-slate-900/70">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">快速体验账号</h2>
              <p className="text-xs text-slate-400">点击即可自动填充</p>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {DEMO_ACCOUNTS.map((account) => (
                <button
                  key={account.username}
                  type="button"
                  onClick={() => {
                    setUsername(account.username);
                    setPassword(account.password);
                  }}
                  className="group flex flex-col gap-2 rounded-2xl border border-transparent bg-white/80 px-4 py-3 text-left shadow-sm transition-all hover:border-brand/60 hover:shadow-brand dark:bg-slate-900/70"
                >
                  <div className="flex items-center justify-between text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {account.name}
                    <span className="text-xs text-brand opacity-0 transition-opacity group-hover:opacity-100">一键填充</span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-300">
                    账号 {account.username} · 密码 {account.password}
                  </p>
                  <p className="text-xs leading-relaxed text-slate-400 dark:text-slate-400">{account.description}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        <Card className="glass-panel mx-auto w-full max-w-md rounded-3xl p-1">
          <CardHeader className="space-y-2 rounded-2xl bg-white/80 px-6 py-6 shadow-inner dark:bg-slate-900/80">
            <CardTitle className="text-xl">登录系统</CardTitle>
            <CardDescription className="text-xs">
              支持家长 / 教师 / 教练角色，根据权限自动跳转至专属工作台。
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5 px-6 py-6">
            <form className="space-y-5" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <Label htmlFor="username">账号</Label>
                <Input
                  id="username"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  placeholder="请输入账号"
                  autoComplete="username"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">密码</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="请输入密码"
                  autoComplete="current-password"
                  required
                />
              </div>

              <div className="flex items-center justify-between rounded-2xl border border-white/60 bg-white/80 px-4 py-3 text-xs text-slate-500 shadow-sm dark:border-slate-800/60 dark:bg-slate-900/70 dark:text-slate-300">
                <span>深色模式</span>
                <div className="flex items-center gap-2">
                  <Switch checked={theme === 'dark'} onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')} />
                  <span>{theme === 'dark' ? '已启用' : '未启用'}</span>
                </div>
              </div>

              {error ? <p className="text-xs text-accent">{error}</p> : null}

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? '登录中...' : '立即登录'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


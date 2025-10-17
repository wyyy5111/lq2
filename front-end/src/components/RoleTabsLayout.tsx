import type { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/auth';

type TabItem = {
  key: string;
  label: string;
  path: string;
  icon: ReactNode;
  accent?: boolean;
};

type RoleTabsLayoutProps = {
  tabs: TabItem[];
  activeKey: string;
  children: ReactNode;
  title: string;
  subtitle?: string;
};

export function RoleTabsLayout({ tabs, activeKey, children, title, subtitle }: RoleTabsLayoutProps) {
  const navigate = useNavigate();
  const logout = useAuthStore((state) => state.logout);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-slate-50 pb-24 text-slate-900 dark:bg-slate-950 dark:text-slate-100 md:pb-6">
      <span className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-gradient-to-b from-brand/18 via-brand/6 to-transparent blur-3xl" />

      <header className="sticky top-0 z-30 border-b border-white/50 bg-white/70 backdrop-blur-xl dark:border-slate-800/80 dark:bg-slate-900/70">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-5 py-5 md:flex-row md:items-center md:justify-between md:py-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/60 bg-white/70 px-4 py-1 text-xs font-semibold uppercase tracking-[0.28em] text-brand-dark shadow-sm backdrop-blur dark:border-slate-700/60 dark:bg-slate-900/70 dark:text-brand-light">
              Youth Skill Monitor
            </div>
            <h1 className="text-2xl font-semibold md:text-3xl">{title}</h1>
            {subtitle ? <p className="text-sm text-slate-500 dark:text-slate-300">{subtitle}</p> : null}
          </div>

          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <nav className="hidden items-center gap-2 rounded-full border border-white/50 bg-white/70 p-1 text-sm shadow-sm backdrop-blur dark:border-slate-700/60 dark:bg-slate-900/60 md:flex">
              {tabs.map((tab) => (
                <Link
                  key={tab.key}
                  to={tab.path}
                  className={cn(
                    'flex items-center gap-2 rounded-full px-4 py-2 transition-all duration-200',
                    activeKey === tab.key
                      ? 'bg-brand text-white shadow-brand'
                      : 'text-slate-500 hover:text-brand dark:text-slate-300 dark:hover:text-brand-light',
                  )}
                >
                  <span className="h-4 w-4 text-current">{tab.icon}</span>
                  {tab.label}
                </Link>
              ))}
            </nav>

            <Button
              aria-label="退出登录"
              onClick={handleLogout}
              variant="outline"
              size="sm"
              className="rounded-full border-brand/30 bg-white/80 px-5 text-brand hover:border-brand hover:bg-brand hover:text-white dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-brand"
            >
              退出登录
            </Button>
          </div>
        </div>
      </header>

      <main className="relative z-20 flex-1 px-4 pb-10 pt-8 md:px-8">
        <div className="mx-auto w-full max-w-6xl space-y-8">{children}</div>
      </main>

      <nav className="fixed bottom-4 left-1/2 z-40 flex w-[92%] max-w-xl -translate-x-1/2 items-center justify-between rounded-2xl border border-white/70 bg-white/90 px-4 py-3 shadow-lg backdrop-blur dark:border-slate-800/70 dark:bg-slate-900/85 md:hidden">
        {tabs.map((tab) => (
          <Link
            key={tab.key}
            to={tab.path}
            className={cn(
              'flex flex-col items-center gap-1 text-xs font-medium transition-colors',
              activeKey === tab.key ? 'text-brand' : 'text-slate-400 hover:text-brand',
            )}
          >
            <span className="h-5 w-5 text-current">{tab.icon}</span>
            {tab.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}


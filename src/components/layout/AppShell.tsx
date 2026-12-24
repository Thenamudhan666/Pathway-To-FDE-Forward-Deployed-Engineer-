import React, { useState } from 'react';
import {
  Award,
  Brain,
  Briefcase,
  Building2,
  CalendarRange,
  CheckSquare,
  Code2,
  Compass,
  Cpu,
  FlaskConical,
  FolderKanban,
  History,
  LayoutDashboard,
  LogIn,
  LogOut,
  Map,
  Menu,
  MessageSquareCode,
  Network,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { useCareerStore } from '@/store/useCareerStore';

export interface NavItem {
  path: string;
  label: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  group: 'HEADQUARTERS' | 'SIX COMPETENCY WINGS' | 'DELIVERY & VALIDATION' | 'OPERATIONS';
  accent?: string;
}

export const NAV_ITEMS: NavItem[] = [
  // 1-4: Headquarters
  { path: '/', label: 'Home — Building Construction', icon: Building2, group: 'HEADQUARTERS' },
  { path: '/dashboard', label: 'Career Dashboard', icon: LayoutDashboard, group: 'HEADQUARTERS' },
  { path: '/explore', label: 'Explore Building', icon: Compass, group: 'HEADQUARTERS' },
  { path: '/roadmap', label: 'FDE Master Roadmap', icon: Map, group: 'HEADQUARTERS' },

  // 5-10: Six Competency Wings
  { path: '/wing/sde', label: 'Software Engineering', icon: Code2, group: 'SIX COMPETENCY WINGS', accent: '#3B82F6' },
  { path: '/wing/ai', label: 'AI Solutionist', icon: Brain, group: 'SIX COMPETENCY WINGS', accent: '#8B5CF6' },
  { path: '/wing/customer', label: 'Customer-Facing Partner', icon: Users, group: 'SIX COMPETENCY WINGS', accent: '#D99B52' },
  { path: '/wing/mlops', label: 'AI Systems & MLOps', icon: Cpu, group: 'SIX COMPETENCY WINGS', accent: '#06B6D4' },
  { path: '/wing/architecture', label: 'Solutions Architecture', icon: Network, group: 'SIX COMPETENCY WINGS', accent: '#6366F1' },
  { path: '/wing/consulting', label: 'AI Consulting', icon: Briefcase, group: 'SIX COMPETENCY WINGS', accent: '#10B981' },

  // 11-16: Delivery & Validation
  { path: '/projects', label: 'Projects', icon: FolderKanban, group: 'DELIVERY & VALIDATION' },
  { path: '/certifications', label: 'Certifications', icon: Award, group: 'DELIVERY & VALIDATION' },
  { path: '/labs', label: 'Practical Labs', icon: FlaskConical, group: 'DELIVERY & VALIDATION' },
  { path: '/interviews', label: 'Interview Preparation', icon: MessageSquareCode, group: 'DELIVERY & VALIDATION' },
  { path: '/plan', label: '52-Week Plan', icon: CalendarRange, group: 'DELIVERY & VALIDATION' },
  { path: '/readiness', label: 'Career Readiness', icon: ShieldCheck, group: 'DELIVERY & VALIDATION' },

  // 17-18: Operations
  { path: '/history', label: 'Learning History', icon: History, group: 'OPERATIONS' },
  { path: '/settings', label: 'Settings', icon: Settings, group: 'OPERATIONS' },
];

const NAV_GROUPS: NavItem['group'][] = [
  'HEADQUARTERS',
  'SIX COMPETENCY WINGS',
  'DELIVERY & VALIDATION',
  'OPERATIONS',
];

interface AppShellProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  onOpenAuth: () => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  currentPath,
  onNavigate,
  onOpenAuth,
  children,
}) => {
  const { evaluation, user, logout, backendMode, notifications, dismissNotification } = useCareerStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isFullViewportScene = currentPath === '/' || currentPath === '/explore';

  const handleNav = (path: string) => {
    onNavigate(path);
    setMobileOpen(false);
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#0b0d11] text-[#e8ecf2]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-white/[0.07] bg-[#0e121a] lg:flex">
        {/* Brand Header */}
        <div className="flex items-center gap-3 border-b border-white/[0.07] px-5 py-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-400/30 bg-gradient-to-br from-blue-500/20 to-violet-500/20">
            <Building2 className="h-5 w-5 text-blue-400" />
          </div>
          <div>
            <div className="font-display text-sm font-bold tracking-wider text-white">FDE ASCENSION</div>
            <div className="font-mono text-[9px] uppercase tracking-widest text-slate-400">
              Foundation → Production
            </div>
          </div>
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          {NAV_GROUPS.map((grp) => (
            <div key={grp}>
              <div className="mb-1.5 px-2.5 font-mono text-[10px] font-semibold tracking-widest text-slate-500">
                {grp}
              </div>
              <div className="space-y-0.5">
                {NAV_ITEMS.filter((item) => item.group === grp).map((item) => {
                  const Icon = item.icon;
                  const active = currentPath === item.path;
                  return (
                    <button
                      key={item.path}
                      type="button"
                      onClick={() => handleNav(item.path)}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition ${
                        active
                          ? 'bg-white/[0.08] text-white shadow-xs'
                          : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
                      }`}
                    >
                      <Icon
                        className="h-4 w-4 shrink-0"
                        style={item.accent ? { color: active ? item.accent : undefined } : undefined}
                      />
                      <span className="truncate">{item.label}</span>
                      {item.accent && (
                        <span
                          className="ml-auto h-1.5 w-1.5 rounded-full opacity-80"
                          style={{ backgroundColor: item.accent }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom Building Stage Mini-Card */}
        <div className="border-t border-white/[0.07] p-3">
          <div className="rounded-xl border border-white/10 bg-[#141a24] p-3">
            <div className="flex items-center justify-between font-mono text-[10px] text-slate-400">
              <span>{evaluation.stageInfo.code}</span>
              <span className="text-blue-300">{evaluation.overallBuildingPercent}% BUILT</span>
            </div>
            <div className="mt-1 truncate text-xs font-semibold text-white">{evaluation.stageInfo.name}</div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-500 to-violet-500 transition-all duration-500"
                style={{ width: `${Math.max(2, evaluation.overallBuildingPercent)}%` }}
              />
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/70" onClick={() => setMobileOpen(false)} />
          <div className="relative flex w-72 max-w-[85vw] flex-col bg-[#0e121a] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
              <span className="font-display text-sm font-bold tracking-wider text-white">FDE ASCENSION</span>
              <button onClick={() => setMobileOpen(false)} className="text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-4 overflow-y-auto p-3">
              {NAV_GROUPS.map((grp) => (
                <div key={grp}>
                  <div className="mb-1 px-2 font-mono text-[10px] tracking-widest text-slate-500">{grp}</div>
                  {NAV_ITEMS.filter((i) => i.group === grp).map((item) => {
                    const Icon = item.icon;
                    const active = currentPath === item.path;
                    return (
                      <button
                        key={item.path}
                        type="button"
                        onClick={() => handleNav(item.path)}
                        className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium ${
                          active ? 'bg-white/10 text-white' : 'text-slate-400'
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </nav>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Architectural Command Bar */}
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-white/[0.07] bg-[#0e121a]/95 px-4 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-white/10 p-1.5 text-slate-300 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2">
              <span className="rounded bg-blue-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-blue-300">
                {evaluation.stageInfo.code}
              </span>
              <span className="hidden text-xs font-medium text-slate-300 sm:inline">
                {evaluation.stageInfo.name}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Compact live metrics */}
            <div className="hidden items-center gap-4 font-mono text-[11px] text-slate-400 md:flex">
              <span>
                CURRICULUM: <strong className="text-white">{evaluation.overallCurriculumPercent}%</strong>
              </span>
              <span>
                SKILLS:{' '}
                <strong className="text-white">
                  {evaluation.totals.completedSkills}/{evaluation.totals.totalSkills}
                </strong>
              </span>
              <span>
                READINESS:{' '}
                <strong className={evaluation.isFdeCareerReady ? 'text-emerald-400' : 'text-white'}>
                  {evaluation.readinessPassedCount}/{evaluation.readinessTotalCount}
                </strong>
              </span>
            </div>

            {/* Persistence Status Pill */}
            <span
              className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[10px] text-slate-300 xl:inline-flex"
              title="Active persistent storage engine"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              {backendMode === 'sqlite-api' ? 'SQLITE DB' : 'LOCAL VAULT'}
            </span>

            {/* Account control */}
            {user ? (
              <div className="flex items-center gap-2">
                <span className="hidden text-xs font-medium text-slate-200 sm:inline">
                  {user.displayName}
                </span>
                <button
                  type="button"
                  onClick={() => logout()}
                  className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-xs text-slate-300 transition hover:bg-white/10 hover:text-white"
                  title="Sign out"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="flex items-center gap-1.5 rounded-lg border border-blue-500/40 bg-blue-600/20 px-3 py-1.5 text-xs font-medium text-blue-200 transition hover:bg-blue-600/30"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Sign In / Sync</span>
              </button>
            )}
          </div>
        </header>

        {/* Page Viewport */}
        <main className={`relative min-h-0 flex-1 ${isFullViewportScene ? 'overflow-hidden' : 'overflow-y-auto arch-grid-bg'}`}>
          {children}

          {/* Architectural Upgrade Toast Notifications */}
          {notifications.length > 0 && (
            <div className="pointer-events-none fixed bottom-4 right-4 z-40 flex w-80 max-w-[90vw] flex-col gap-2">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className="pointer-events-auto arch-panel flex items-start gap-3 rounded-xl border-blue-400/40 p-3.5 shadow-2xl"
                >
                  <div className="mt-0.5 rounded-lg bg-blue-500/20 p-1.5 text-blue-300">
                    {n.kind === 'stage' ? (
                      <Sparkles className="h-4 w-4" />
                    ) : (
                      <CheckSquare className="h-4 w-4" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-white">{n.title}</div>
                    <div className="mt-0.5 text-[11px] text-slate-400">{n.subtitle}</div>
                  </div>
                  <button
                    onClick={() => dismissNotification(n.id)}
                    className="text-slate-500 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

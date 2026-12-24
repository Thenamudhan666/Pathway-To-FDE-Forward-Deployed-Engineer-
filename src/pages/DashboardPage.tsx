import React from 'react';
import {
  ArrowUpRight,
  Award,
  Building2,
  CheckCircle2,
  Clock,
  FolderKanban,
  Layers,
  Lock,
  ShieldCheck,
  Sparkles,
  Target,
} from 'lucide-react';
import { WINGS } from '@/data/wings';
import { useCareerStore } from '@/store/useCareerStore';

interface DashboardPageProps {
  onNavigate: (path: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const { evaluation } = useCareerStore();
  const { totals } = evaluation;
  const nextLocked = evaluation.nextLockedComponents.slice(0, 3);

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-5 sm:p-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-widest text-blue-400">
            EXECUTIVE TELEMETRY // DYNAMICALLY COMPUTED
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-white">FDE Career Dashboard</h1>
          <p className="mt-1 text-sm text-slate-400">
            Every metric, wing gauge, and architectural unlock is calculated live from your verified progress records.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="flex items-center gap-2 rounded-xl border border-blue-400/35 bg-blue-600/20 px-4 py-2.5 text-xs font-semibold text-blue-200 transition hover:bg-blue-600/30"
        >
          <Building2 className="h-4 w-4" />
          Return to 3D Construction Site
        </button>
      </div>

      {/* Primary KPI Grid */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {[
          {
            label: 'Total Curriculum Skills',
            value: String(totals.totalSkills),
            sub: `${totals.remainingSkills} remaining`,
            icon: Layers,
            tone: 'text-white',
          },
          {
            label: 'Completed (Prod + Master)',
            value: String(totals.completedSkills),
            sub: `${totals.productionReadySkills} prod · ${totals.masteredSkills} mastered`,
            icon: CheckCircle2,
            tone: 'text-emerald-400',
          },
          {
            label: 'Skills In Progress',
            value: String(totals.inProgressSkills),
            sub: `${evaluation.overallCurriculumPercent}% weighted`,
            icon: Target,
            tone: 'text-blue-400',
          },
          {
            label: 'Production Projects',
            value: `${totals.projectsCompleted}/${totals.totalProjects}`,
            sub: `${totals.labsCompleted}/${totals.totalLabs} labs done`,
            icon: FolderKanban,
            tone: 'text-violet-400',
          },
          {
            label: 'Pro Certs & Hours',
            value: `${totals.certsPassed} certs`,
            sub: `${totals.loggedHours}h logged · ~${totals.estimatedRemainingHours}h left`,
            icon: Award,
            tone: 'text-amber-400',
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="arch-panel-solid rounded-2xl p-4">
              <div className="flex items-center justify-between text-slate-400">
                <span className="font-mono text-[10px] uppercase tracking-wider">{kpi.label}</span>
                <Icon className="h-4 w-4 opacity-70" />
              </div>
              <div className={`mt-2 font-display text-2xl font-bold ${kpi.tone}`}>{kpi.value}</div>
              <div className="mt-1 font-mono text-[11px] text-slate-400">{kpi.sub}</div>
            </div>
          );
        })}
      </section>

      {/* Construction Status + Next Upgrade */}
      <section className="grid gap-5 lg:grid-cols-3">
        <div className="arch-panel-solid rounded-2xl p-6 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-widest text-blue-400">
                HEADQUARTERS CONSTRUCTION STATUS
              </span>
              <h2 className="mt-1 font-display text-xl font-bold text-white">
                {evaluation.stageInfo.code}: {evaluation.stageInfo.name}
              </h2>
            </div>
            <div className="text-right">
              <div className="font-display text-3xl font-bold text-white">
                {evaluation.overallBuildingPercent}%
              </div>
              <div className="font-mono text-[10px] text-slate-400">
                {evaluation.unlockedComponentsCount}/{evaluation.totalComponentsCount} COMPONENTS UNLOCKED
              </div>
            </div>
          </div>

          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            {evaluation.stageInfo.description}
          </p>

          <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 via-violet-500 to-emerald-400 transition-all duration-700"
              style={{ width: `${Math.max(1.5, evaluation.overallBuildingPercent)}%` }}
            />
          </div>

          {/* Next Locked Components with Exact Unlock Criteria */}
          <div className="mt-5">
            <div className="mb-2.5 font-mono text-[11px] uppercase tracking-wider text-slate-400">
              Next Construction Upgrades & Required Skills
            </div>
            {nextLocked.length === 0 ? (
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-200">
                All 24 structural & operational headquarters components unlocked — Stage 7 FDE Headquarters operational!
              </div>
            ) : (
              <div className="grid gap-3 md:grid-cols-3">
                {nextLocked.map((comp) => (
                  <div key={comp.id} className="rounded-xl border border-white/10 bg-[#0f141d] p-3.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] text-amber-300">STAGE {comp.stage}</span>
                      <span className="font-mono text-[10px] text-slate-400">
                        {Math.round(comp.progress * 100)}%
                      </span>
                    </div>
                    <div className="mt-1 text-xs font-semibold text-white">{comp.name}</div>
                    <div className="mt-2 space-y-1">
                      {comp.requirements.map((r, i) => (
                        <div key={i} className="text-[11px] text-slate-400">
                          <span className={r.satisfied ? 'text-emerald-400' : 'text-slate-500'}>
                            {r.satisfied ? '✓ ' : '○ '}
                          </span>
                          {r.label} ({r.current}/{r.target})
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Career Readiness Gate Summary */}
        <div className="arch-panel-solid flex flex-col justify-between rounded-2xl p-6">
          <div>
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-emerald-400">
              <ShieldCheck className="h-4 w-4" /> EVIDENCE-GATED READINESS
            </div>
            <h2 className="mt-1 font-display text-xl font-bold text-white">
              {evaluation.isFdeCareerReady ? 'FDE CAREER READY' : 'IN CONSTRUCTION'}
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Courses & exams alone never unlock Stage 7. All 20 competencies require demonstrable implementation, deployment, or client evidence.
            </p>

            <div className="mt-5 flex items-baseline gap-2">
              <span className="font-display text-4xl font-bold text-white">
                {evaluation.readinessPassedCount}
              </span>
              <span className="font-mono text-sm text-slate-400">
                / {evaluation.readinessTotalCount} competencies passing Min Gate
              </span>
            </div>

            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                style={{
                  width: `${(evaluation.readinessPassedCount / evaluation.readinessTotalCount) * 100}%`,
                }}
              />
            </div>

            <div className="mt-4 space-y-1.5">
              <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                TOP PRIORITY GAPS
              </div>
              {evaluation.readinessBlockers.slice(0, 4).map((b, i) => (
                <div key={i} className="flex items-center gap-2 text-xs text-slate-300">
                  <Lock className="h-3 w-3 shrink-0 text-slate-500" />
                  <span className="truncate">{b}</span>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('/readiness')}
            className="mt-5 flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] py-2.5 text-xs font-semibold text-white transition hover:bg-white/10"
          >
            Open 20-Competency Audit <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>

      {/* Six Competency Wing Indicators */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-white">
            Six Competency Wings (3 Core Pillars + 3 Overlapping Specializations)
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('/roadmap')}
            className="text-xs font-medium text-blue-400 hover:underline"
          >
            View Master Roadmap & Venn Matrix →
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {WINGS.map((w) => {
            const m = evaluation.wingMetrics[w.id];
            return (
              <div
                key={w.id}
                onClick={() => onNavigate(`/wing/${w.id}`)}
                className="arch-panel-solid group cursor-pointer rounded-2xl p-5 transition hover:border-white/20"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: w.accentHex }} />
                      <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                        {w.code} · {w.kind === 'core-pillar' ? 'CORE PILLAR' : 'OVERLAP SPEC'}
                      </span>
                    </div>
                    <h3 className="mt-1 font-display text-base font-bold text-white group-hover:text-blue-300">
                      {w.name}
                    </h3>
                  </div>
                  <div className="text-right">
                    <div className="font-display text-xl font-bold text-white">
                      {m.weightedProgress}%
                    </div>
                    <div className="font-mono text-[10px] text-slate-400">WING STAGE {m.wingStage}/7</div>
                  </div>
                </div>

                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.max(1, m.weightedProgress)}%`,
                      backgroundColor: w.accentHex,
                    }}
                  />
                </div>

                <div className="mt-4 grid grid-cols-4 gap-2 border-t border-white/[0.06] pt-3 font-mono text-[10px] text-slate-400">
                  <div>
                    <div className="text-slate-500">SKILLS</div>
                    <div className="mt-0.5 text-slate-200">
                      {m.completedCount}/{m.totalSkills}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">AVG PROF</div>
                    <div className="mt-0.5 text-slate-200">{m.avgProficiency}/5</div>
                  </div>
                  <div>
                    <div className="text-slate-500">PROJECTS</div>
                    <div className="mt-0.5 text-slate-200">
                      {m.projectsCompleted}/{m.totalProjects}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">REM HRS</div>
                    <div className="mt-0.5 flex items-center gap-1 text-slate-200">
                      <Clock className="h-2.5 w-2.5" />
                      {m.remainingHours}h
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 11 Career Milestones */}
      <section className="arch-panel-solid rounded-2xl p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-white">FDE Ascension Milestones</h2>
            <p className="text-xs text-slate-400">
              Major production engineering & client delivery inflection points tracked automatically.
            </p>
          </div>
          <span className="font-mono text-xs text-blue-300">
            {evaluation.milestones.filter((m) => m.unlocked).length} / {evaluation.milestones.length} UNLOCKED
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {evaluation.milestones.map((ms) => (
            <div
              key={ms.id}
              className={`rounded-xl border p-3.5 transition ${
                ms.unlocked
                  ? 'border-emerald-500/35 bg-emerald-500/[0.07]'
                  : 'border-white/10 bg-[#0f141d]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {ms.unlocked ? (
                    <Sparkles className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <Lock className="h-3.5 w-3.5 text-slate-500" />
                  )}
                  <span className="text-xs font-semibold text-white">{ms.title}</span>
                </div>
                <span className="font-mono text-[10px] text-slate-400">
                  {Math.round(ms.progress * 100)}%
                </span>
              </div>
              <p className="mt-1 text-[11px] text-slate-400">{ms.description}</p>
              <div className="mt-2 font-mono text-[10px] text-slate-500">Gate: {ms.criteria}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

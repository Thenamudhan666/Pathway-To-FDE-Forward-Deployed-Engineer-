import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  FolderKanban,
  Hammer,
  Search,
  Sparkles,
} from 'lucide-react';
import { ALL_ASSIGNMENTS, MODULES_BY_ID } from '@/data/seeds/seedLoader';
import { MANDATORY_PORTFOLIO_BUILDS } from '@/data/verificationGates';
import { WINGS_BY_ID } from '@/data/wings';
import { useCareerStore } from '@/store/useCareerStore';
import { PILLAR_LABELS, type PillarId } from '@/types/learning';

interface AssignmentsHubPageProps {
  onNavigate: (path: string) => void;
}

export const AssignmentsHubPage: React.FC<AssignmentsHubPageProps> = ({ onNavigate }) => {
  const { state } = useCareerStore();
  const [pillar, setPillar] = useState<'ALL' | PillarId>('ALL');
  const [levelFilter, setLevelFilter] = useState<'ALL' | number>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'passed' | 'open'>('ALL');
  const [search, setSearch] = useState('');
  const [limit, setLimit] = useState(36);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ALL_ASSIGNMENTS.filter((a) => {
      const mod = MODULES_BY_ID[a.moduleId];
      if (!mod) return false;
      if (pillar !== 'ALL' && mod.pillar !== pillar) return false;
      if (levelFilter !== 'ALL' && a.level !== levelFilter) return false;
      const passed = state.mastery.labSubmissions[a.id]?.status === 'passed';
      if (statusFilter === 'passed' && !passed) return false;
      if (statusFilter === 'open' && passed) return false;
      if (q) {
        const hay = `${a.id} ${a.moduleId} ${a.title} ${a.description} ${mod.skillName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [pillar, levelFilter, statusFilter, search, state.mastery.labSubmissions]);

  const passedTotal = Object.values(state.mastery.labSubmissions).filter(
    (s) => s.status === 'passed'
  ).length;

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-5 sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-widest text-violet-400">
            PRACTICAL ENGINEERING BUILD TRACK // 4 MANDATORY BUILDS + {ALL_ASSIGNMENTS.length} LABS
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-white">
            Practical Assignments &amp; Portfolio Builds
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-slate-400">
            Every skill pairs theory with Level 1–5 real-world engineering builds requiring GitHub repositories, live deployments, or architecture/SOW deliverables and rubric self-audits.
          </p>
        </div>

        <div className="arch-panel-solid rounded-xl px-4 py-2 text-right font-mono">
          <div className="text-[10px] text-slate-400">ASSIGNMENTS PASSED</div>
          <div className="text-lg font-bold text-emerald-300">
            {passedTotal}/{ALL_ASSIGNMENTS.length}
          </div>
        </div>
      </div>

      {/* The 4 Mandatory Portfolio Builds (PDF Page 3) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold text-white">
            <Sparkles className="h-5 w-5 text-amber-400" /> The 4 Mandatory Portfolio Builds (The Real Proof)
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('/projects')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-400 hover:underline"
          >
            <FolderKanban className="h-3.5 w-3.5" /> Open Full 37-Project Portfolio Tracker →
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {MANDATORY_PORTFOLIO_BUILDS.map((b) => {
            const wing = WINGS_BY_ID[b.wingId];
            return (
              <div
                key={b.id}
                className="arch-panel-solid flex flex-col justify-between rounded-2xl border border-amber-400/25 p-5"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
                    <span className="rounded bg-amber-500/20 px-2 py-0.5 font-bold text-amber-200">
                      MANDATORY BUILD #{b.number}
                    </span>
                    <span
                      className="rounded px-2 py-0.5 font-semibold"
                      style={{ backgroundColor: wing.accentSoft, color: wing.accentHex }}
                    >
                      {b.pillars}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-white">{b.title}</h3>
                  <p className="text-xs leading-relaxed text-slate-300">{b.summary}</p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {b.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded bg-white/[0.05] px-2 py-0.5 font-mono text-[10px] text-blue-200"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  <ul className="space-y-1 pt-2 text-xs text-slate-300">
                    {b.mustInclude.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Filter Bar for All 747 Practical Assignments */}
      <section className="arch-panel-solid grid gap-3 rounded-2xl p-4 md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search module code, assignment title, deliverable..."
            className="w-full rounded-xl border border-white/10 bg-[#0d1118] py-2 pl-9 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-blue-400 focus:outline-none"
          />
        </div>

        <select
          value={pillar}
          onChange={(e) => setPillar(e.target.value as 'ALL' | PillarId)}
          className="rounded-xl border border-white/10 bg-[#0d1118] px-3 py-2 text-xs text-slate-200 md:col-span-3"
        >
          <option value="ALL">All Pillars</option>
          {(Object.keys(PILLAR_LABELS) as PillarId[]).map((p) => (
            <option key={p} value={p}>
              {PILLAR_LABELS[p]}
            </option>
          ))}
        </select>

        <select
          value={levelFilter}
          onChange={(e) =>
            setLevelFilter(e.target.value === 'ALL' ? 'ALL' : Number(e.target.value))
          }
          className="rounded-xl border border-white/10 bg-[#0d1118] px-3 py-2 text-xs text-slate-200 md:col-span-2"
        >
          <option value="ALL">All Levels (1–5)</option>
          {[1, 2, 3, 4, 5].map((lv) => (
            <option key={lv} value={lv}>
              Level {lv}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'ALL' | 'passed' | 'open')}
          className="rounded-xl border border-white/10 bg-[#0d1118] px-3 py-2 text-xs text-slate-200 md:col-span-2"
        >
          <option value="ALL">All Statuses</option>
          <option value="open">Open / Remaining</option>
          <option value="passed">Passed</option>
        </select>
      </section>

      <div className="font-mono text-[11px] text-slate-400">
        Showing {Math.min(limit, filtered.length)} of {filtered.length} practical assignments
      </div>

      {/* Assignments Grid */}
      <div className="grid gap-3.5 md:grid-cols-2 xl:grid-cols-3">
        {filtered.slice(0, limit).map((a) => {
          const mod = MODULES_BY_ID[a.moduleId];
          const sub = state.mastery.labSubmissions[a.id];
          const passed = sub?.status === 'passed';
          return (
            <div
              key={a.id}
              className={`arch-panel-solid flex flex-col justify-between rounded-2xl border p-4 transition ${
                passed ? 'border-emerald-500/45 bg-emerald-500/[0.04]' : 'border-white/10'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                  <div className="flex items-center gap-1.5">
                    <span className="rounded bg-violet-500/20 px-2 py-0.5 font-bold text-violet-200">
                      L{a.level}
                    </span>
                    <span className="rounded bg-white/10 px-2 py-0.5 font-bold text-white">
                      {a.moduleId}
                    </span>
                  </div>
                  {passed && (
                    <span className="inline-flex items-center gap-1 rounded bg-emerald-500/20 px-2 py-0.5 text-emerald-300 font-bold">
                      <CheckCircle2 className="h-3 w-3" /> PASSED ({sub.totalScorePct}%)
                    </span>
                  )}
                </div>
                <h3 className="font-display text-sm font-bold text-white">{a.title}</h3>
                <div className="text-[11px] text-slate-400">{mod?.skillName}</div>
                <p className="line-clamp-3 text-xs leading-relaxed text-slate-300">
                  {a.description}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-white/[0.07] pt-3">
                <span className="font-mono text-[10px] text-slate-500">
                  {a.rubric.length} rubric criteria
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate(`/learn/${a.moduleId}`)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-400 hover:underline"
                >
                  <Hammer className="h-3.5 w-3.5" /> Submit in Studio <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length > limit && (
        <div className="text-center">
          <button
            type="button"
            onClick={() => setLimit((n) => n + 36)}
            className="rounded-xl border border-white/15 bg-[#141922] px-5 py-2.5 text-xs font-semibold text-slate-200 hover:bg-white/10"
          >
            Load More ({filtered.length - limit} remaining)
          </button>
        </div>
      )}
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Code2,
  Filter,
  Lock,
  Search,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import {
  ALL_MODULES,
  ASSIGNMENTS_BY_MODULE,
  DOCS_BY_MODULE,
  PROBLEMS_BY_MODULE,
  VIDEOS_BY_MODULE,
  computePopulationManifest,
} from '@/data/seeds/seedLoader';
import { WINGS_BY_ID } from '@/data/wings';
import { useCareerStore } from '@/store/useCareerStore';
import {
  PILLAR_LABELS,
  PILLAR_TO_WING,
  type ModuleCategory,
  type PillarId,
} from '@/types/learning';
import type { ModuleGateStatus } from '@/engines/completionGate';

interface LearnCatalogPageProps {
  onNavigate: (path: string) => void;
}

const PILLARS: Array<{ id: 'ALL' | PillarId; label: string }> = [
  { id: 'ALL', label: 'All 6 Pillars' },
  { id: 'sde', label: 'P1 · SDE (89)' },
  { id: 'ai_solutionist', label: 'P2 · AI Solutionist (169)' },
  { id: 'customer_facing', label: 'P3 · Customer-Facing (55)' },
  { id: 'ai_systems_mlops', label: 'P4 · MLOps (23)' },
  { id: 'solutions_architecture', label: 'P5 · Architecture (20)' },
  { id: 'ai_consulting', label: 'P6 · Consulting (15)' },
];

const CATEGORY_LABELS: Record<ModuleCategory, string> = {
  coding_major: 'Coding Major (20 Problems)',
  coding_minor: 'Coding Minor (5 Problems)',
  ai_engineering: 'AI Engineering Lab',
  infrastructure: 'Infrastructure / Deploy',
  non_coding: 'Client / Architecture Sim',
  certification: 'Certification Gate',
};

const GATE_BADGE: Record<
  ModuleGateStatus,
  { label: string; className: string }
> = {
  not_started: {
    label: 'NOT STARTED',
    className: 'border-white/10 bg-white/[0.04] text-slate-400',
  },
  in_progress: {
    label: 'IN PROGRESS',
    className: 'border-blue-400/40 bg-blue-500/15 text-blue-300',
  },
  practice_locked: {
    label: 'PRACTICE LOCKED',
    className: 'border-amber-400/50 bg-amber-500/15 text-amber-300',
  },
  completed: {
    label: 'COMPLETED',
    className: 'border-emerald-400/50 bg-emerald-500/15 text-emerald-300',
  },
};

export const LearnCatalogPage: React.FC<LearnCatalogPageProps> = ({ onNavigate }) => {
  const { buildingBridge } = useCareerStore();

  const [pillarFilter, setPillarFilter] = useState<'ALL' | PillarId>('ALL');
  const [domainFilter, setDomainFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | ModuleCategory>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ModuleGateStatus>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');
  const [search, setSearch] = useState('');

  const manifest = useMemo(() => computePopulationManifest(), []);

  const domains = useMemo(() => {
    const base =
      pillarFilter === 'ALL'
        ? ALL_MODULES
        : ALL_MODULES.filter((m) => m.pillar === pillarFilter);
    return ['ALL', ...Array.from(new Set(base.map((m) => m.domain)))];
  }, [pillarFilter]);

  const filteredModules = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ALL_MODULES.filter((m) => {
      if (pillarFilter !== 'ALL' && m.pillar !== pillarFilter) return false;
      if (domainFilter !== 'ALL' && m.domain !== domainFilter) return false;
      if (categoryFilter !== 'ALL' && m.category !== categoryFilter) return false;
      if (priorityFilter !== 'ALL' && m.priority !== priorityFilter) return false;
      const gate = buildingBridge.moduleGates[m.id];
      if (statusFilter !== 'ALL' && gate?.status !== statusFilter) return false;
      if (q) {
        const hay = `${m.id} ${m.skillName} ${m.domain} ${m.topic}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    pillarFilter,
    domainFilter,
    categoryFilter,
    priorityFilter,
    statusFilter,
    search,
    buildingBridge.moduleGates,
  ]);

  const completedTotal = useMemo(
    () =>
      Object.values(buildingBridge.moduleGates).filter((g) => g.status === 'completed').length,
    [buildingBridge.moduleGates]
  );
  const practiceLockedTotal = useMemo(
    () =>
      Object.values(buildingBridge.moduleGates).filter((g) => g.status === 'practice_locked')
        .length,
    [buildingBridge.moduleGates]
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-5 sm:p-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-widest text-blue-400">
            LEARNING, PRACTICE &amp; ENGINEERING MASTERY ENGINE // 371 VERIFIED MODULES
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-white">
            FDE Mastery Curriculum Browser
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-slate-400">
            Every skill opens an 8-tab Mastery Studio (Overview · Learn · Watch · Read · Practice · Build · Assess · Notes) enforced by a hard completion gate — watching videos alone never completes a skill.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('/practice')}
            className="flex items-center gap-2 rounded-xl border border-blue-400/40 bg-blue-600/20 px-3.5 py-2 text-xs font-semibold text-blue-200 transition hover:bg-blue-600/30"
          >
            <Code2 className="h-4 w-4" /> Training Ground
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/watch-read')}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#141922] px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
          >
            <BookOpen className="h-4 w-4" /> Watch &amp; Read Library
          </button>
        </div>
      </div>

      {/* Live Manifest & 3-Tier Bridge Banner */}
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="arch-panel-solid rounded-2xl p-4">
          <div className="flex items-center justify-between font-mono text-[10px] text-slate-400">
            <span>POPULATION STATUS</span>
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-1 font-display text-2xl font-bold text-white">
            {manifest.totals.populated_verified}/{manifest.totals.skills}
          </div>
          <div className="mt-0.5 text-[11px] text-emerald-300">
            Verified live links ({manifest.totals.draft_unverified} draft)
          </div>
        </div>

        <div className="arch-panel-solid rounded-2xl p-4">
          <div className="flex items-center justify-between font-mono text-[10px] text-slate-400">
            <span>TIER 1 · FOUNDATION</span>
            <BookOpen className="h-4 w-4 text-blue-400" />
          </div>
          <div className="mt-1 font-display text-2xl font-bold text-blue-300">
            {buildingBridge.learningProgressPct}%
          </div>
          <div className="mt-0.5 text-[11px] text-slate-400">
            Concepts, verified videos &amp; docs
          </div>
        </div>

        <div className="arch-panel-solid rounded-2xl p-4">
          <div className="flex items-center justify-between font-mono text-[10px] text-slate-400">
            <span>TIER 2 · STRUCTURE</span>
            <Wrench className="h-4 w-4 text-amber-400" />
          </div>
          <div className="mt-1 font-display text-2xl font-bold text-amber-300">
            {buildingBridge.practiceProgressPct}%
          </div>
          <div className="mt-0.5 text-[11px] text-slate-400">
            Coding drills &amp; practical builds ({practiceLockedTotal} practice-locked)
          </div>
        </div>

        <div className="arch-panel-solid rounded-2xl p-4">
          <div className="flex items-center justify-between font-mono text-[10px] text-slate-400">
            <span>TIER 3 · MASTERY</span>
            <Sparkles className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-1 font-display text-2xl font-bold text-emerald-300">
            {completedTotal}/{ALL_MODULES.length}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-400">
            Modules passing all hard completion gates ({buildingBridge.engineeringMasteryPct}%)
          </div>
        </div>
      </section>

      {/* Pillar Quick Pills */}
      <div className="flex flex-wrap gap-1.5">
        {PILLARS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              setPillarFilter(p.id);
              setDomainFilter('ALL');
            }}
            className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
              pillarFilter === p.id
                ? 'bg-blue-600 text-white'
                : 'border border-white/10 bg-[#141922] text-slate-300 hover:bg-white/[0.08]'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Filter Bar */}
      <section className="arch-panel-solid grid gap-3 rounded-2xl p-4 md:grid-cols-12">
        <div className="relative md:col-span-4">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by code (SDE-A01), skill, domain..."
            className="w-full rounded-xl border border-white/10 bg-[#0d1118] py-2 pl-9 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-blue-400 focus:outline-none"
          />
        </div>

        <select
          value={domainFilter}
          onChange={(e) => setDomainFilter(e.target.value)}
          className="rounded-xl border border-white/10 bg-[#0d1118] px-3 py-2 text-xs text-slate-200 focus:border-blue-400 focus:outline-none md:col-span-3"
        >
          {domains.map((d) => (
            <option key={d} value={d}>
              {d === 'ALL' ? 'All Domains' : d}
            </option>
          ))}
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as 'ALL' | ModuleCategory)}
          className="rounded-xl border border-white/10 bg-[#0d1118] px-3 py-2 text-xs text-slate-200 focus:border-blue-400 focus:outline-none md:col-span-2"
        >
          <option value="ALL">All Categories</option>
          {(Object.keys(CATEGORY_LABELS) as ModuleCategory[]).map((c) => (
            <option key={c} value={c}>
              {CATEGORY_LABELS[c]}
            </option>
          ))}
        </select>

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="rounded-xl border border-white/10 bg-[#0d1118] px-3 py-2 text-xs text-slate-200 focus:border-blue-400 focus:outline-none md:col-span-1"
        >
          <option value="ALL">Priority</option>
          <option value="Must Learn">Must Learn</option>
          <option value="Should Learn">Should Learn</option>
          <option value="Advanced Spec">Advanced</option>
          <option value="Optional/Emerging">Optional</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'ALL' | ModuleGateStatus)}
          className="rounded-xl border border-white/10 bg-[#0d1118] px-3 py-2 text-xs text-slate-200 focus:border-blue-400 focus:outline-none md:col-span-2"
        >
          <option value="ALL">All Gate Statuses</option>
          <option value="not_started">Not Started</option>
          <option value="in_progress">In Progress</option>
          <option value="practice_locked">Practice Locked</option>
          <option value="completed">Completed</option>
        </select>
      </section>

      <div className="flex items-center justify-between font-mono text-[11px] text-slate-400">
        <span className="flex items-center gap-1.5">
          <Filter className="h-3.5 w-3.5" /> Showing {filteredModules.length} of {ALL_MODULES.length}{' '}
          skills
        </span>
        {(pillarFilter !== 'ALL' ||
          domainFilter !== 'ALL' ||
          categoryFilter !== 'ALL' ||
          statusFilter !== 'ALL' ||
          priorityFilter !== 'ALL' ||
          search) && (
          <button
            type="button"
            onClick={() => {
              setPillarFilter('ALL');
              setDomainFilter('ALL');
              setCategoryFilter('ALL');
              setStatusFilter('ALL');
              setPriorityFilter('ALL');
              setSearch('');
            }}
            className="text-blue-400 hover:underline"
          >
            Clear Filters
          </button>
        )}
      </div>

      {/* Module Cards Grid */}
      <div className="grid gap-3.5 md:grid-cols-2 xl:grid-cols-3">
        {filteredModules.map((mod) => {
          const wing = WINGS_BY_ID[PILLAR_TO_WING[mod.pillar]];
          const gate = buildingBridge.moduleGates[mod.id];
          const badge = GATE_BADGE[gate?.status || 'not_started'];
          const vidCount = (VIDEOS_BY_MODULE[mod.id] || []).length;
          const docCount = (DOCS_BY_MODULE[mod.id] || []).length;
          const probCount = (PROBLEMS_BY_MODULE[mod.id] || []).length;
          const assCount = (ASSIGNMENTS_BY_MODULE[mod.id] || []).length;

          return (
            <div
              key={mod.id}
              onClick={() => onNavigate(`/learn/${mod.id}`)}
              className="group arch-panel-solid flex cursor-pointer flex-col justify-between rounded-2xl border border-white/10 p-4 transition hover:border-blue-400/50 hover:bg-[#171e2b]"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="rounded px-2 py-0.5 font-mono text-[10px] font-bold"
                      style={{ backgroundColor: wing.accentSoft, color: wing.accentHex }}
                    >
                      {mod.id}
                    </span>
                    <span className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-[9px] uppercase text-slate-400">
                      {mod.category.replace('_', ' ')}
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[9px] font-semibold ${badge.className}`}
                  >
                    {gate?.status === 'practice_locked' && <Lock className="h-2.5 w-2.5" />}
                    {gate?.status === 'completed' && <CheckCircle2 className="h-2.5 w-2.5" />}
                    {badge.label}
                  </span>
                </div>

                <h3 className="mt-2 font-display text-base font-bold text-white group-hover:text-blue-300">
                  {mod.skillName}
                </h3>
                <div className="mt-0.5 font-mono text-[10px] text-slate-400">
                  {PILLAR_LABELS[mod.pillar]} · {mod.domain}
                </div>

                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-400">
                  {mod.overview.whyItMattersForFDE}
                </p>

                {/* Resource counts */}
                <div className="mt-3 flex flex-wrap gap-1.5 font-mono text-[10px] text-slate-300">
                  <span className="rounded bg-white/[0.04] px-2 py-0.5">{vidCount} videos</span>
                  <span className="rounded bg-white/[0.04] px-2 py-0.5">{docCount} docs</span>
                  {probCount > 0 && (
                    <span className="rounded bg-blue-500/10 px-2 py-0.5 text-blue-300">
                      {gate?.problemsPassed || 0}/{probCount} problems
                    </span>
                  )}
                  <span className="rounded bg-violet-500/10 px-2 py-0.5 text-violet-300">
                    {assCount} labs
                  </span>
                  {mod.populationState === 'populated_verified' ? (
                    <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-emerald-300">
                      verified
                    </span>
                  ) : (
                    <span className="rounded bg-amber-500/10 px-2 py-0.5 text-amber-300">
                      unverified-opt
                    </span>
                  )}
                </div>
              </div>

              {/* Gate progress bar + CTA */}
              <div className="mt-4 border-t border-white/[0.06] pt-3">
                <div className="flex items-center justify-between font-mono text-[10px] text-slate-400">
                  <span>HARD GATE COMPLETION</span>
                  <span className="font-bold text-white">{gate?.completionPct || 0}%</span>
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      gate?.status === 'completed'
                        ? 'bg-emerald-400'
                        : gate?.status === 'practice_locked'
                          ? 'bg-amber-400'
                          : 'bg-blue-500'
                    }`}
                    style={{ width: `${Math.max(2, gate?.completionPct || 0)}%` }}
                  />
                </div>
                <div className="mt-2.5 flex items-center justify-between text-xs">
                  <span className="truncate pr-2 font-mono text-[10px] text-slate-500">
                    {gate && gate.missingRequirements.length > 0
                      ? `${gate.missingRequirements.length} gate items left`
                      : 'All hard gates verified'}
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-blue-400 group-hover:translate-x-0.5 transition">
                    8-Tab Studio <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Filter,
  FolderGit2,
  Search,
  Sparkles,
} from 'lucide-react';
import { WINGS_BY_ID } from '@/data/wings';
import { getDomainsForWing, SKILLS_BY_WING } from '@/data/skills';
import { hasSkillEvidence } from '@/engine/constructionEngine';
import { useCareerStore } from '@/store/useCareerStore';
import type { PriorityLevel, SkillStatus, WingId } from '@/types/fde';

interface WingCurriculumPageProps {
  wingId: WingId;
  onOpenSkill: (skillId: string) => void;
  onNavigate: (path: string) => void;
}

const STATUS_STYLE: Record<SkillStatus, string> = {
  'Not Started': 'border-white/10 bg-white/[0.03] text-slate-400',
  Learning: 'border-sky-500/35 bg-sky-500/15 text-sky-300',
  Practicing: 'border-blue-500/40 bg-blue-500/15 text-blue-300',
  Implemented: 'border-violet-500/40 bg-violet-500/15 text-violet-300',
  'Production Ready': 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
  Mastered: 'border-amber-400/50 bg-amber-500/15 text-amber-200',
};

export const WingCurriculumPage: React.FC<WingCurriculumPageProps> = ({
  wingId,
  onOpenSkill,
  onNavigate,
}) => {
  const { state, evaluation } = useCareerStore();
  const wing = WINGS_BY_ID[wingId];
  const metrics = evaluation.wingMetrics[wingId];
  const domains = useMemo(() => getDomainsForWing(wingId), [wingId]);
  const allWingSkills = SKILLS_BY_WING[wingId];

  const [selectedDomain, setSelectedDomain] = useState<string>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<PriorityLevel | 'ALL'>('ALL');
  const [statusFilter, setStatusFilter] = useState<SkillStatus | 'ALL'>('ALL');
  const [search, setSearch] = useState('');

  // Reset domain filter if wing changes
  React.useEffect(() => {
    setSelectedDomain('ALL');
    setSearch('');
  }, [wingId]);

  const filteredSkills = useMemo(() => {
    return allWingSkills.filter((sk) => {
      if (selectedDomain !== 'ALL' && sk.domainCode !== selectedDomain) return false;
      if (priorityFilter !== 'ALL' && sk.priority !== priorityFilter) return false;
      const curStatus = state.skills[sk.id]?.status || 'Not Started';
      if (statusFilter !== 'ALL' && curStatus !== statusFilter) return false;
      if (
        search &&
        !`${sk.name} ${sk.subskill || ''} ${sk.category} ${sk.detailedExplanation}`
          .toLowerCase()
          .includes(search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [allWingSkills, selectedDomain, priorityFilter, statusFilter, search, state.skills]);

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-5 sm:p-8">
      {/* Wing Architectural Hero Banner */}
      <div className="arch-panel-solid relative overflow-hidden rounded-2xl p-6">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full opacity-15 blur-3xl"
          style={{ backgroundColor: wing.accentHex }}
        />
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="rounded-md px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest"
                style={{ backgroundColor: wing.accentSoft, color: wing.accentHex }}
              >
                {wing.code} · {wing.kind === 'core-pillar' ? 'CORE FDE PILLAR' : 'OVERLAPPING SPECIALIZATION'}
              </span>
              <span className="font-mono text-[11px] text-slate-400">
                ARCHITECTURAL WING STAGE {metrics.wingStage}/7
              </span>
            </div>
            <h1 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">{wing.name}</h1>
            <p className="mt-1 text-sm text-slate-300">{wing.objective}</p>
            <p className="mt-2 text-xs text-slate-400">
              <strong className="text-slate-300">Architectural Wing Identity:</strong> {wing.architecturalIdentity}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            <div className="rounded-xl border border-white/10 bg-[#0d121a] px-4 py-3">
              <div className="font-mono text-[10px] text-slate-400">WEIGHTED</div>
              <div className="mt-0.5 font-display text-2xl font-bold text-white">
                {metrics.weightedProgress}%
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#0d121a] px-4 py-3">
              <div className="font-mono text-[10px] text-slate-400">COMPLETED</div>
              <div className="mt-0.5 font-display text-2xl font-bold text-emerald-400">
                {metrics.completedCount}/{metrics.totalSkills}
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#0d121a] px-4 py-3">
              <div className="font-mono text-[10px] text-slate-400">AVG PROF</div>
              <div className="mt-0.5 font-display text-2xl font-bold text-blue-300">
                {metrics.avgProficiency}/5
              </div>
            </div>
          </div>
        </div>

        {/* Special shortcuts for AI Solutionist (Agent Frameworks) & Customer Partner */}
        {wingId === 'ai' && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-violet-500/25 bg-violet-500/[0.07] px-4 py-2.5 text-xs">
            <span className="text-violet-200">
              High-priority focus: <strong>RAG, Tool Calling, Agentic AI, LangGraph, Google ADK, OpenAI Agents SDK & MCP</strong> (169 total skills across Domains A–J).
            </span>
            <button
              type="button"
              onClick={() => onNavigate('/roadmap')}
              className="font-semibold text-violet-300 hover:underline"
            >
              Open 12-Framework Comparison Matrix →
            </button>
          </div>
        )}
        {wingId === 'customer' && (
          <div className="mt-4 rounded-xl border border-amber-500/25 bg-amber-500/[0.07] px-4 py-2.5 text-xs text-amber-200">
            Every skill in this wing includes a real <strong>Client Role-Play Simulation</strong>, <strong>Real-World Case Study</strong>, and <strong>Pass Assessment Gate</strong> — click any skill to inspect & log evidence.
          </div>
        )}
      </div>

      {/* Domain Tabs */}
      {domains.length > 1 && (
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedDomain('ALL')}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              selectedDomain === 'ALL'
                ? 'bg-blue-600 text-white'
                : 'border border-white/10 bg-[#141922] text-slate-300 hover:bg-white/[0.08]'
            }`}
          >
            All Domains ({allWingSkills.length})
          </button>
          {domains.map((dom) => {
            const done = dom.skills.filter((sk) => {
              const st = state.skills[sk.id]?.status;
              return st === 'Production Ready' || st === 'Mastered';
            }).length;
            return (
              <button
                key={dom.code}
                type="button"
                onClick={() => setSelectedDomain(dom.code)}
                className={`rounded-xl px-3.5 py-2 text-xs font-medium transition ${
                  selectedDomain === dom.code
                    ? 'bg-white/15 text-white ring-1 ring-white/25'
                    : 'border border-white/10 bg-[#141922] text-slate-300 hover:bg-white/[0.08]'
                }`}
              >
                {dom.code}. {dom.name}{' '}
                <span className="ml-1 font-mono text-[10px] text-slate-400">
                  ({done}/{dom.skills.length})
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Search & Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${allWingSkills.length} skills in ${wing.shortName}...`}
            className="w-full rounded-xl border border-white/10 bg-[#141922] py-2 pl-10 pr-4 text-xs text-white placeholder:text-slate-500 focus:border-blue-400 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Filter className="h-3.5 w-3.5 text-slate-500" />
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as PriorityLevel | 'ALL')}
            className="rounded-xl border border-white/10 bg-[#141922] px-3 py-2 text-xs text-slate-200 focus:border-blue-400 focus:outline-none"
          >
            <option value="ALL">All Priorities</option>
            <option value="Must Learn">Must Learn</option>
            <option value="Should Learn">Should Learn</option>
            <option value="Advanced Spec">Advanced Spec</option>
            <option value="Optional/Emerging">Optional/Emerging</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as SkillStatus | 'ALL')}
            className="rounded-xl border border-white/10 bg-[#141922] px-3 py-2 text-xs text-slate-200 focus:border-blue-400 focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="Not Started">Not Started</option>
            <option value="Learning">Learning</option>
            <option value="Practicing">Practicing</option>
            <option value="Implemented">Implemented</option>
            <option value="Production Ready">Production Ready</option>
            <option value="Mastered">Mastered</option>
          </select>
        </div>
      </div>

      {/* Skills Grid */}
      <div className="text-xs font-mono text-slate-400">
        Showing {filteredSkills.length} of {allWingSkills.length} skills — click any skill to inspect full curriculum, exercises, evidence & status controls.
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {filteredSkills.map((sk) => {
          const prog = state.skills[sk.id];
          const curStatus: SkillStatus = prog?.status || 'Not Started';
          const prof = prog?.proficiency ?? 0;
          const verified = hasSkillEvidence(prog);

          return (
            <button
              key={sk.id}
              type="button"
              onClick={() => onOpenSkill(sk.id)}
              className="arch-panel-solid group flex flex-col justify-between rounded-xl p-4 text-left transition hover:border-blue-400/45 hover:bg-[#19202d]"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="font-mono text-[10px] text-slate-500">
                    {sk.domainCode} · {sk.category}
                  </span>
                  <span
                    className={`shrink-0 rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold ${STATUS_STYLE[curStatus]}`}
                  >
                    {curStatus}
                  </span>
                </div>

                <h3 className="mt-1.5 font-display text-sm font-bold text-white group-hover:text-blue-300">
                  {sk.name}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-400">
                  {sk.detailedExplanation}
                </p>

                {sk.clientSimulation && (
                  <div className="mt-2 line-clamp-1 rounded bg-amber-500/10 px-2 py-1 text-[10px] text-amber-200/90">
                    Sim: {sk.clientSimulation}
                  </div>
                )}
              </div>

              <div className="mt-3.5 flex items-center justify-between border-t border-white/[0.06] pt-2.5 font-mono text-[10px] text-slate-400">
                <div className="flex items-center gap-2">
                  <span
                    className={
                      sk.priority === 'Must Learn'
                        ? 'text-blue-300'
                        : sk.priority === 'Should Learn'
                          ? 'text-slate-300'
                          : 'text-slate-500'
                    }
                  >
                    {sk.priority}
                  </span>
                  <span>·</span>
                  <span className="flex items-center gap-0.5">
                    <Clock className="h-2.5 w-2.5" /> {sk.estimatedHours}h
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {verified && (
                    <span className="flex items-center gap-0.5 text-emerald-400" title="Evidence attached">
                      <FolderGit2 className="h-3 w-3" />
                    </span>
                  )}
                  <span className="flex items-center gap-0.5 text-slate-300">
                    {curStatus === 'Mastered' ? (
                      <Sparkles className="h-3 w-3 text-amber-300" />
                    ) : curStatus === 'Production Ready' ? (
                      <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                    ) : null}
                    {prof}/5
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

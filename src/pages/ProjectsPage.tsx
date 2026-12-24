import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  CheckSquare,
  ExternalLink,
  FolderGit2,
  Globe,
  Search,
  Square,
  X,
} from 'lucide-react';
import { AI_PRODUCTION_CHECKLIST_ITEMS, PROJECTS } from '@/data/projects';
import { WINGS_BY_ID } from '@/data/wings';
import { useCareerStore } from '@/store/useCareerStore';
import type { ProjectCategory, ProjectDefinition, ProjectStatus } from '@/types/fde';

const PROJECT_STATUSES: ProjectStatus[] = [
  'Not Started',
  'Planning',
  'Development',
  'Testing',
  'Deployment',
  'Production Ready',
  'Completed',
];

const CATEGORIES: (ProjectCategory | 'ALL')[] = [
  'ALL',
  'SDE',
  'AI Solutionist',
  'MLOps',
  'Solutions Architecture',
  'Consulting',
];

export const ProjectsPage: React.FC = () => {
  const { state, updateProject } = useCareerStore();
  const [catFilter, setCatFilter] = useState<ProjectCategory | 'ALL'>('ALL');
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | 'ALL'>('ALL');
  const [search, setSearch] = useState('');
  const [activeProject, setActiveProject] = useState<ProjectDefinition | null>(null);

  const filtered = useMemo(() => {
    return PROJECTS.filter((p) => {
      if (catFilter !== 'ALL' && p.category !== catFilter) return false;
      const st = state.projects[p.id]?.status || 'Not Started';
      if (statusFilter !== 'ALL' && st !== statusFilter) return false;
      if (
        search &&
        !`${p.name} ${p.description} ${p.technologyStack.join(' ')}`
          .toLowerCase()
          .includes(search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [catFilter, statusFilter, search, state.projects]);

  const completedCount = PROJECTS.filter((p) => {
    const st = state.projects[p.id]?.status;
    return st === 'Production Ready' || st === 'Completed';
  }).length;

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-5 sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-widest text-blue-400">
            PRODUCTION-GRADE PORTFOLIO // TABS 10–14 ({PROJECTS.length} PROJECTS)
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-white">Engineering Project Portfolio</h1>
          <p className="mt-1 text-sm text-slate-400">
            37 production-grade projects across SDE, AI Solutionist, MLOps, Solutions Architecture, and AI Consulting. Completing projects upgrades their corresponding headquarters wings.
          </p>
        </div>
        <div className="arch-panel-solid rounded-xl px-4 py-2.5 text-right">
          <div className="font-mono text-[10px] text-slate-400">SHIPPED TO PRODUCTION</div>
          <div className="font-display text-2xl font-bold text-emerald-400">
            {completedCount} / {PROJECTS.length}
          </div>
        </div>
      </div>

      {/* Category Pills & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCatFilter(c)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                catFilter === c
                  ? 'bg-blue-600 text-white'
                  : 'border border-white/10 bg-[#141922] text-slate-300 hover:bg-white/[0.08]'
              }`}
            >
              {c === 'ALL' ? `All (${PROJECTS.length})` : c}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as ProjectStatus | 'ALL')}
            className="rounded-xl border border-white/10 bg-[#141922] px-3 py-2 text-xs text-slate-200 focus:border-blue-400 focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            {PROJECT_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
          <div className="relative w-56">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search stack or project..."
              className="w-full rounded-xl border border-white/10 bg-[#141922] py-2 pl-9 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-blue-400 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Project Cards */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((proj) => {
          const prog = state.projects[proj.id];
          const status = prog?.status || 'Not Started';
          const stagesDone = prog?.completedStages?.length || 0;
          const wing = WINGS_BY_ID[proj.wingId];

          return (
            <button
              key={proj.id}
              type="button"
              onClick={() => setActiveProject(proj)}
              className="arch-panel-solid group flex flex-col justify-between rounded-2xl p-5 text-left transition hover:border-blue-400/50 hover:bg-[#19202e]"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span
                    className="rounded px-2 py-0.5 font-mono text-[10px] font-semibold uppercase"
                    style={{ backgroundColor: wing.accentSoft, color: wing.accentHex }}
                  >
                    #{String(proj.number).padStart(2, '0')} · {proj.category}
                  </span>
                  <span
                    className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold ${
                      status === 'Completed' || status === 'Production Ready'
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : status === 'Not Started'
                          ? 'bg-white/5 text-slate-400'
                          : 'bg-blue-500/15 text-blue-300'
                    }`}
                  >
                    {status}
                  </span>
                </div>

                <h3 className="mt-2 font-display text-base font-bold text-white group-hover:text-blue-300">
                  {proj.name}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-400">
                  {proj.description}
                </p>

                <div className="mt-3 flex flex-wrap gap-1">
                  {proj.technologyStack.slice(0, 4).map((tech) => (
                    <span
                      key={tech}
                      className="rounded bg-white/[0.05] px-2 py-0.5 font-mono text-[10px] text-slate-300"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3 font-mono text-[10px] text-slate-400">
                <span>
                  STAGES: {stagesDone}/{proj.implementationStages.length} · {proj.difficulty}
                </span>
                <span className="text-blue-400">Inspect Blueprint →</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Full 26-Field Project Blueprint & Tracking Drawer */}
      {activeProject && (
        <ProjectDetailDrawer
          project={activeProject}
          onClose={() => setActiveProject(null)}
          onSave={updateProject}
        />
      )}
    </div>
  );
};

const ProjectDetailDrawer: React.FC<{
  project: ProjectDefinition;
  onClose: () => void;
  onSave: (projectId: string, patch: Partial<import('@/types/fde').ProjectProgress>) => Promise<void>;
}> = ({ project, onClose, onSave }) => {
  const { state } = useCareerStore();
  const prog = state.projects[project.id];
  const status = prog?.status || 'Not Started';
  const completedStages = prog?.completedStages || [];
  const checklist = prog?.productionChecklist || {};
  const [githubUrl, setGithubUrl] = useState(prog?.githubUrl || '');
  const [liveUrl, setLiveUrl] = useState(prog?.liveUrl || '');
  const [notes, setNotes] = useState(prog?.notes || '');
  const [saved, setSaved] = useState(false);

  const toggleStage = (idx: number) => {
    const next = completedStages.includes(idx)
      ? completedStages.filter((i) => i !== idx)
      : [...completedStages, idx];
    onSave(project.id, { completedStages: next });
  };

  const toggleChecklist = (key: string) => {
    onSave(project.id, {
      productionChecklist: { ...checklist, [key]: !checklist[key] },
    });
  };

  const handleSaveMeta = async () => {
    await onSave(project.id, { githubUrl, liveUrl, notes });
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-xs" onClick={onClose}>
      <div
        className="flex h-full w-full max-w-3xl flex-col border-l border-white/10 bg-[#10151e] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-white/10 px-6 py-5">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-blue-400">
              PROJECT #{String(project.number).padStart(2, '0')} · {project.category} · {project.difficulty}
            </div>
            <h2 className="mt-1 font-display text-xl font-bold text-white">{project.name}</h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg border border-white/10 p-2 text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {/* Status & Repo Control */}
          <section className="rounded-xl border border-white/10 bg-[#161d29] p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-300">
                Project Status & Delivery Proof
              </span>
              {saved && (
                <span className="flex items-center gap-1 font-mono text-xs text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Saved
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {PROJECT_STATUSES.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => onSave(project.id, { status: st })}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                    status === st
                      ? 'border-blue-400 bg-blue-600/25 text-white'
                      : 'border-white/10 bg-white/[0.02] text-slate-400 hover:text-white'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 flex items-center gap-1 text-xs text-slate-400">
                  <FolderGit2 className="h-3.5 w-3.5" /> GitHub Repository URL
                </label>
                <input
                  type="url"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  placeholder="https://github.com/you/repo"
                  className="w-full rounded-lg border border-white/10 bg-[#0c1018] px-3 py-2 text-xs text-white focus:border-blue-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 flex items-center gap-1 text-xs text-slate-400">
                  <Globe className="h-3.5 w-3.5" /> Live Production / Demo URL
                </label>
                <input
                  type="url"
                  value={liveUrl}
                  onChange={(e) => setLiveUrl(e.target.value)}
                  placeholder="https://app.yourdomain.com"
                  className="w-full rounded-lg border border-white/10 bg-[#0c1018] px-3 py-2 text-xs text-white focus:border-blue-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-400">Architecture & Delivery Notes</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Benchmark results, ADRs, latency numbers, lessons learned..."
                className="w-full rounded-lg border border-white/10 bg-[#0c1018] px-3 py-2 text-xs text-white focus:border-blue-400 focus:outline-none"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleSaveMeta}
                className="rounded-lg bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
              >
                Save Links & Notes
              </button>
            </div>
          </section>

          {/* Implementation Stages Checklist */}
          <section className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
            <h3 className="mb-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-slate-300">
              Implementation Stages ({completedStages.length}/{project.implementationStages.length})
            </h3>
            <div className="space-y-1.5">
              {project.implementationStages.map((stage, idx) => {
                const done = completedStages.includes(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => toggleStage(idx)}
                    className="flex w-full items-center gap-2.5 rounded-lg border border-white/5 bg-[#0e131b] px-3 py-2 text-left text-xs transition hover:border-white/15"
                  >
                    {done ? (
                      <CheckSquare className="h-4 w-4 shrink-0 text-emerald-400" />
                    ) : (
                      <Square className="h-4 w-4 shrink-0 text-slate-500" />
                    )}
                    <span className={done ? 'text-slate-400 line-through' : 'text-slate-200'}>
                      Stage {idx + 1}: {stage}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Production Requirements Checklist */}
          <section className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
            <h3 className="mb-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-slate-300">
              Production-Grade Verification Checklist
            </h3>
            <div className="grid gap-1.5 sm:grid-cols-2">
              {AI_PRODUCTION_CHECKLIST_ITEMS.map((item) => {
                const checked = Boolean(checklist[item.key]);
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => toggleChecklist(item.key)}
                    className="flex items-center gap-2 rounded-lg border border-white/5 bg-[#0e131b] px-2.5 py-2 text-left text-[11px] hover:border-white/15"
                  >
                    {checked ? (
                      <CheckSquare className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    ) : (
                      <Square className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                    )}
                    <span className={checked ? 'text-emerald-200' : 'text-slate-300'}>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Detailed 26-Field Architectural Specification */}
          <section className="grid gap-4 sm:grid-cols-2">
            {[
              { title: 'Business Problem', body: project.businessProblem },
              { title: 'Real-World Use Case', body: project.realWorldUseCase },
              { title: 'Technical Architecture', body: project.technicalArchitecture },
              { title: 'Database Design', body: project.databaseDesign },
              { title: 'API Design', body: project.apiDesign },
              { title: 'Testing Strategy', body: project.testingStrategy },
              { title: 'Deployment Architecture', body: project.deploymentArchitecture },
              { title: 'Monitoring & Cost Strategy', body: `${project.monitoringStrategy} ${project.costConsiderations}` },
            ].map((blk) => (
              <div key={blk.title} className="rounded-xl border border-white/10 bg-white/[0.02] p-3.5">
                <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                  {blk.title}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-200">{blk.body}</p>
              </div>
            ))}
          </section>

          {/* Acceptance Criteria, Resume Line & Interview Points */}
          <section className="space-y-4">
            <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] p-4">
              <div className="font-mono text-[10px] uppercase tracking-wider text-emerald-300">
                Acceptance Criteria & Deliverables
              </div>
              <ul className="mt-2 space-y-1 text-xs text-slate-200">
                {project.acceptanceCriteria.map((ac, i) => (
                  <li key={i}>✓ {ac}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-blue-500/25 bg-blue-500/[0.06] p-4">
              <div className="font-mono text-[10px] uppercase tracking-wider text-blue-300">
                Resume-Ready Project Bullet
              </div>
              <p className="mt-1.5 text-xs italic text-slate-100">&ldquo;{project.resumeDescription}&rdquo;</p>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
              <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                Senior Interview Discussion Points
              </div>
              <ul className="mt-1.5 space-y-1 text-xs text-slate-300">
                {project.interviewDiscussionPoints.map((pt, i) => (
                  <li key={i}>• {pt}</li>
                ))}
              </ul>
            </div>

            {(prog?.githubUrl || prog?.liveUrl) && (
              <div className="flex flex-wrap gap-3 text-xs">
                {prog.githubUrl && (
                  <a
                    href={prog.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-blue-400 hover:underline"
                  >
                    Open GitHub Repo <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                {prog.liveUrl && (
                  <a
                    href={prog.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-emerald-400 hover:underline"
                  >
                    Open Live Deployment <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

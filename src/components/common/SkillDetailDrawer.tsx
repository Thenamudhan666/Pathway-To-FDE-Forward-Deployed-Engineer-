import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  FolderGit2,
  GraduationCap,
  Link2,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { SKILLS_BY_ID } from '@/data/skills';
import { WINGS_BY_ID } from '@/data/wings';
import { hasSkillEvidence } from '@/engine/constructionEngine';
import { useCareerStore } from '@/store/useCareerStore';
import { skillIdToPdfCode } from '@/types/learning';
import type { ProficiencyScore, SkillDefinition, SkillStatus } from '@/types/fde';

const STATUSES: SkillStatus[] = [
  'Not Started',
  'Learning',
  'Practicing',
  'Implemented',
  'Production Ready',
  'Mastered',
];

const PROFICIENCY_LABELS: Record<ProficiencyScore, string> = {
  0: '0 — No knowledge',
  1: '1 — Basic awareness',
  2: '2 — Foundational understanding',
  3: '3 — Practical implementation',
  4: '4 — Advanced implementation',
  5: '5 — Production-grade mastery',
};

interface SkillDetailDrawerProps {
  skill: SkillDefinition | null;
  onClose: () => void;
  onSelectSkill: (skillId: string) => void;
  onOpenMasteryStudio?: (moduleId: string) => void;
}

export const SkillDetailDrawer: React.FC<SkillDetailDrawerProps> = ({
  skill,
  onClose,
  onSelectSkill,
  onOpenMasteryStudio,
}) => {
  const { state, updateSkill } = useCareerStore();
  const progress = skill ? state.skills[skill.id] : undefined;

  const [status, setStatus] = useState<SkillStatus>('Not Started');
  const [proficiency, setProficiency] = useState<ProficiencyScore>(0);
  const [githubUrl, setGithubUrl] = useState('');
  const [evidenceLinks, setEvidenceLinks] = useState<string[]>([]);
  const [newLink, setNewLink] = useState('');
  const [notes, setNotes] = useState('');
  const [completionDate, setCompletionDate] = useState('');
  const [evidenceWarning, setEvidenceWarning] = useState<string | null>(null);
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    if (!skill) return;
    const p = state.skills[skill.id];
    setStatus(p?.status || 'Not Started');
    setProficiency((p?.proficiency ?? 0) as ProficiencyScore);
    setGithubUrl(p?.githubUrl || '');
    setEvidenceLinks(p?.evidenceLinks || []);
    setNotes(p?.notes || '');
    setCompletionDate(p?.completionDate || '');
    setNewLink('');
    setEvidenceWarning(null);
    setSavedBanner(false);
  }, [skill?.id, state.skills]);

  if (!skill) return null;
  const wing = WINGS_BY_ID[skill.wingId];

  const draftProgress = {
    skillId: skill.id,
    status,
    proficiency,
    githubUrl,
    evidenceLinks,
    notes,
    completionDate: completionDate || undefined,
    updatedAt: new Date().toISOString(),
  };
  const draftHasEvidence = hasSkillEvidence(draftProgress);

  const handleStatusPick = (nextStatus: SkillStatus) => {
    setEvidenceWarning(null);
    if ((nextStatus === 'Production Ready' || nextStatus === 'Mastered') && !draftHasEvidence) {
      setEvidenceWarning(
        'Practical evidence required: add a GitHub repo link, live evidence URL, or detailed implementation notes (>= 20 chars) before marking Production Ready or Mastered.'
      );
      return;
    }
    setStatus(nextStatus);
    if (nextStatus === 'Not Started') setProficiency(0);
    else if (nextStatus === 'Learning' && proficiency < 1) setProficiency(1);
    else if (nextStatus === 'Practicing' && proficiency < 2) setProficiency(2);
    else if (nextStatus === 'Implemented' && proficiency < 3) setProficiency(3);
    else if (nextStatus === 'Production Ready' && proficiency < 4) setProficiency(4);
    else if (nextStatus === 'Mastered') setProficiency(5);
  };

  const handleAddEvidenceLink = () => {
    const trimmed = newLink.trim();
    if (!trimmed) return;
    setEvidenceLinks((prev) => [...prev, trimmed]);
    setNewLink('');
    setEvidenceWarning(null);
  };

  const handleSave = async () => {
    if ((status === 'Production Ready' || status === 'Mastered') && !draftHasEvidence) {
      setEvidenceWarning(
        'Add a GitHub URL, evidence URL, or implementation notes (>= 20 chars) to verify Production Ready / Mastered status.'
      );
      return;
    }
    await updateSkill(skill.id, {
      status,
      proficiency,
      githubUrl: githubUrl.trim() || undefined,
      evidenceLinks,
      notes,
      completionDate: completionDate || undefined,
    });
    setEvidenceWarning(null);
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2200);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs" onClick={onClose}>
      <div
        className="flex h-full w-full max-w-2xl flex-col border-l border-white/10 bg-[#10151e] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-white/10 px-6 py-5">
          <div className="space-y-1.5 pr-4">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="rounded px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider"
                style={{ backgroundColor: wing.accentSoft, color: wing.accentHex }}
              >
                {wing.shortName} · Domain {skill.domainCode}
              </span>
              <span className="rounded bg-white/5 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                {skill.priority}
              </span>
              <span className="rounded bg-white/5 px-2 py-0.5 font-mono text-[10px] text-slate-400">
                {skill.difficulty} · {skill.estimatedHours}h · Interview: {skill.interviewRelevance}
              </span>
            </div>
            <h2 className="font-display text-xl font-bold text-white">{skill.name}</h2>
            {skill.subskill && <p className="text-xs text-slate-400">{skill.subskill}</p>}
          </div>
          <button
            onClick={onClose}
            className="rounded-lg border border-white/10 p-2 text-slate-400 transition hover:bg-white/5 hover:text-white"
            aria-label="Close skill panel"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {/* Direct Launch into the 8-Tab Skill Mastery Studio */}
          {onOpenMasteryStudio && (
            <button
              type="button"
              onClick={() => onOpenMasteryStudio(skillIdToPdfCode(skill.id))}
              className="flex w-full items-center justify-between rounded-xl border border-blue-400/45 bg-gradient-to-r from-blue-600/25 to-violet-600/25 px-4 py-3 text-left transition hover:from-blue-600/35 hover:to-violet-600/35"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/25 text-blue-300">
                  <GraduationCap className="h-4 w-4" />
                </div>
                <div>
                  <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-blue-300">
                    {skillIdToPdfCode(skill.id)} · FULL 8-TAB MASTERY STUDIO
                  </div>
                  <div className="text-xs text-slate-200">
                    Open Videos, Docs, Concept Checklist, Coding Drills, Labs, Quiz &amp; Notes
                  </div>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-blue-300" />
            </button>
          )}

          {/* Interactive Progress & Evidence Tracker */}
          <section className="rounded-xl border border-white/10 bg-[#161d29] p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-300">
                Skill Mastery & Verification Control
              </h3>
              {savedBanner && (
                <span className="flex items-center gap-1 font-mono text-xs text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Saved to DB
                </span>
              )}
            </div>

            {/* 6 Learning Statuses */}
            <div>
              <label className="mb-2 block text-xs text-slate-400">Learning Status</label>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                {STATUSES.map((st) => {
                  const active = status === st;
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => handleStatusPick(st)}
                      className={`rounded-lg border px-2.5 py-2 text-xs font-medium transition ${
                        active
                          ? 'border-blue-400/70 bg-blue-500/20 text-white'
                          : 'border-white/10 bg-white/[0.02] text-slate-400 hover:border-white/20 hover:text-slate-200'
                      }`}
                    >
                      {st}
                    </button>
                  );
                })}
              </div>
            </div>

            {evidenceWarning && (
              <div className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <span>{evidenceWarning}</span>
              </div>
            )}

            {/* Proficiency 0-5 */}
            <div>
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="text-slate-400">Proficiency Score (0–5)</span>
                <span className="font-mono text-blue-300">{PROFICIENCY_LABELS[proficiency]}</span>
              </div>
              <div className="grid grid-cols-6 gap-1.5">
                {([0, 1, 2, 3, 4, 5] as ProficiencyScore[]).map((score) => (
                  <button
                    key={score}
                    type="button"
                    onClick={() => setProficiency(score)}
                    className={`rounded-lg border py-2 font-mono text-xs font-semibold transition ${
                      proficiency === score
                        ? 'border-blue-400 bg-blue-500/25 text-white'
                        : 'border-white/10 bg-white/[0.02] text-slate-400 hover:border-white/25'
                    }`}
                  >
                    {score}
                  </button>
                ))}
              </div>
            </div>

            {/* Evidence & GitHub Inputs */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 flex items-center gap-1.5 text-xs text-slate-400">
                  <FolderGit2 className="h-3.5 w-3.5" /> GitHub Repo / PR Evidence
                </label>
                <input
                  type="url"
                  value={githubUrl}
                  onChange={(e) => {
                    setGithubUrl(e.target.value);
                    setEvidenceWarning(null);
                  }}
                  placeholder="https://github.com/you/project"
                  className="w-full rounded-lg border border-white/10 bg-[#0d1118] px-3 py-2 text-xs text-white placeholder:text-slate-600 focus:border-blue-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Completion Date</label>
                <input
                  type="date"
                  value={completionDate}
                  onChange={(e) => setCompletionDate(e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-[#0d1118] px-3 py-2 text-xs text-white focus:border-blue-400 focus:outline-none"
                />
              </div>
            </div>

            {/* Additional Evidence Links */}
            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs text-slate-400">
                <Link2 className="h-3.5 w-3.5" /> Supporting Evidence Links (Demos, Docs, Benchmarks)
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={newLink}
                  onChange={(e) => setNewLink(e.target.value)}
                  placeholder="https://loom.com/... or https://docs..."
                  className="flex-1 rounded-lg border border-white/10 bg-[#0d1118] px-3 py-2 text-xs text-white placeholder:text-slate-600 focus:border-blue-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddEvidenceLink}
                  className="flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs text-slate-200 hover:bg-white/10"
                >
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              </div>
              {evidenceLinks.length > 0 && (
                <div className="mt-2 space-y-1">
                  {evidenceLinks.map((lnk, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between rounded bg-[#0d1118] px-2.5 py-1.5 text-xs text-blue-300"
                    >
                      <a href={lnk} target="_blank" rel="noreferrer" className="truncate hover:underline">
                        {lnk}
                      </a>
                      <button
                        type="button"
                        onClick={() => setEvidenceLinks((prev) => prev.filter((_, i) => i !== idx))}
                        className="ml-2 text-slate-500 hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Notes */}
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                Engineering Notes & Implementation Proof
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => {
                  setNotes(e.target.value);
                  setEvidenceWarning(null);
                }}
                placeholder="Document what you implemented, edge cases solved, benchmark numbers, or architectural lessons..."
                className="w-full rounded-lg border border-white/10 bg-[#0d1118] px-3 py-2 text-xs text-white placeholder:text-slate-600 focus:border-blue-400 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="font-mono text-[11px] text-slate-400">
                Evidence Status:{' '}
                <strong className={draftHasEvidence ? 'text-emerald-400' : 'text-amber-400'}>
                  {draftHasEvidence ? 'VERIFIED' : 'NEEDED FOR PROD READY'}
                </strong>
              </span>
              <button
                type="button"
                onClick={handleSave}
                className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-500"
              >
                Save Progress & Update Building
              </button>
            </div>
          </section>

          {/* What it means & Why FDEs need it */}
          <section className="space-y-4">
            <div>
              <h4 className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                What This Topic Means
              </h4>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-200">{skill.detailedExplanation}</p>
            </div>
            <div className="rounded-xl border border-blue-500/20 bg-blue-500/[0.06] p-4">
              <h4 className="font-mono text-[11px] uppercase tracking-wider text-blue-300">
                Why You Need It as a Forward Deployed Engineer
              </h4>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-200">{skill.whyItMatters}</p>
            </div>
          </section>

          {/* Customer Simulation & Assessment Gate (when Customer-Facing) */}
          {skill.clientSimulation && (
            <section className="rounded-xl border border-amber-500/25 bg-amber-500/[0.06] p-4 space-y-2.5">
              <h4 className="font-mono text-[11px] uppercase tracking-wider text-amber-300">
                Client Simulation & Assessment Gate
              </h4>
              <p className="text-xs text-slate-200">
                <strong className="text-amber-200">Role-Play Simulation:</strong> {skill.clientSimulation}
              </p>
              {skill.realWorldCaseStudy && (
                <p className="text-xs text-slate-300">
                  <strong className="text-slate-100">Real-World Case Study:</strong> {skill.realWorldCaseStudy}
                </p>
              )}
              {skill.assessmentCriteria && (
                <p className="text-xs text-emerald-300">
                  <strong className="text-emerald-200">Pass Gate:</strong> {skill.assessmentCriteria}
                </p>
              )}
            </section>
          )}

          {/* Prerequisites & Cross-Wing Links */}
          {(skill.prerequisites.length > 0 || (skill.relatedSkillIds && skill.relatedSkillIds.length > 0)) && (
            <section className="space-y-3">
              {skill.prerequisites.length > 0 && (
                <div>
                  <h4 className="mb-2 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    Prerequisites
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {skill.prerequisites.map((pid) => {
                      const pSkill = SKILLS_BY_ID[pid];
                      const pProg = state.skills[pid];
                      const met = pProg && pProg.status !== 'Not Started';
                      return (
                        <button
                          key={pid}
                          type="button"
                          onClick={() => pSkill && onSelectSkill(pid)}
                          className={`rounded-md border px-2.5 py-1 text-xs transition ${
                            met
                              ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
                              : 'border-white/10 bg-white/5 text-slate-300 hover:border-blue-400/50'
                          }`}
                        >
                          {pSkill ? pSkill.name : pid} {met ? `(${pProg.status})` : ''}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {skill.relatedSkillIds && skill.relatedSkillIds.length > 0 && (
                <div>
                  <h4 className="mb-2 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    Shared Cross-Pillar Links
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {skill.relatedSkillIds.map((rid) => {
                      const rSkill = SKILLS_BY_ID[rid];
                      if (!rSkill) return null;
                      return (
                        <button
                          key={rid}
                          type="button"
                          onClick={() => onSelectSkill(rid)}
                          className="rounded-md border border-indigo-400/30 bg-indigo-500/10 px-2.5 py-1 text-xs text-indigo-200 hover:bg-indigo-500/20"
                        >
                          {rSkill.name} ({WINGS_BY_ID[rSkill.wingId].shortName})
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* 4-Stage Competency Ladder */}
          <section className="space-y-2.5">
            <h4 className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
              Competency Progression Ladder
            </h4>
            <div className="grid gap-2 sm:grid-cols-2">
              {[
                { label: 'Beginner', text: skill.beginnerCompetency, color: 'border-slate-600/40' },
                { label: 'Intermediate', text: skill.intermediateCompetency, color: 'border-blue-500/30' },
                { label: 'Advanced', text: skill.advancedCompetency, color: 'border-violet-500/30' },
                { label: 'Production-Ready', text: skill.productionCompetency, color: 'border-emerald-500/35' },
              ].map((lvl) => (
                <div key={lvl.label} className={`rounded-lg border ${lvl.color} bg-white/[0.02] p-3`}>
                  <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                    {lvl.label}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">{lvl.text}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Practical Exercises, Project, Cert & Official Docs */}
          <section className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
              <h4 className="mb-2 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                Practical Exercises
              </h4>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {skill.practicalExercises.map((ex, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-400" />
                    <span>{ex}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3 rounded-xl border border-white/10 bg-white/[0.02] p-4">
              <div>
                <h4 className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                  <BookOpen className="h-3.5 w-3.5" /> Official Documentation
                </h4>
                <a
                  href={skill.officialDocumentation.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-blue-400 hover:underline"
                >
                  {skill.officialDocumentation.label}
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <div>
                <h4 className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                  Associated Project
                </h4>
                <p className="mt-0.5 text-xs text-slate-200">{skill.associatedProject}</p>
              </div>
              <div>
                <h4 className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                  <Award className="h-3.5 w-3.5" /> Relevant Certification
                </h4>
                <p className="mt-0.5 text-xs text-slate-200">{skill.relevantCertification}</p>
              </div>
            </div>
          </section>

          {progress?.updatedAt && (
            <div className="text-right font-mono text-[10px] text-slate-500">
              Last updated: {new Date(progress.updatedAt).toLocaleString()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Link2,
  Lock,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { READINESS_COMPETENCIES } from '@/data/readinessAndPlan';
import { WINGS_BY_ID } from '@/data/wings';
import { useCareerStore } from '@/store/useCareerStore';
import type { ProficiencyScore } from '@/types/fde';

export const CareerReadinessPage: React.FC = () => {
  const { state, evaluation, updateReadiness } = useCareerStore();
  const [selectedId, setSelectedId] = useState<string>(READINESS_COMPETENCIES[0].id);
  const [newUrl, setNewUrl] = useState('');

  const activeComp =
    READINESS_COMPETENCIES.find((c) => c.id === selectedId) || READINESS_COMPETENCIES[0];
  const activeAssess = state.readiness[activeComp.id] || {
    competencyId: activeComp.id,
    score: 0 as ProficiencyScore,
    evidenceSummary: '',
    evidenceLinks: [],
    verifiedBySelfAudit: false,
    updatedAt: '',
  };

  const hasEvidence =
    activeAssess.evidenceLinks.some((u) => u.trim().length > 4) ||
    activeAssess.evidenceSummary.trim().length >= 25;
  const activePasses =
    activeAssess.score >= activeComp.minGate && activeAssess.verifiedBySelfAudit && hasEvidence;

  const handleAddEvidenceLink = () => {
    const trimmed = newUrl.trim();
    if (!trimmed) return;
    updateReadiness(activeComp.id, {
      evidenceLinks: [...activeAssess.evidenceLinks, trimmed],
    });
    setNewUrl('');
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-5 sm:p-8">
      {/* Header & Strict FDE Readiness Gate Banner */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-widest text-emerald-400">
            20-COMPETENCY EVIDENCE-BASED ASSESSMENT // TAB 20
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-white">Career Readiness Engine</h1>
          <p className="mt-1 max-w-3xl text-sm text-slate-400">
            Completing courses or passing exams alone NEVER unlocks FDE Ready or Stage 7. Every competency requires verifiable code, architecture, live deployment, or client-facing evidence meeting its strict Minimum Gate (3 or 4 out of 5).
          </p>
        </div>

        <div
          className={`rounded-2xl border px-5 py-3 text-right ${
            evaluation.isFdeCareerReady
              ? 'border-emerald-500/50 bg-emerald-500/15'
              : 'border-white/10 bg-[#141922]'
          }`}
        >
          <div className="font-mono text-[10px] uppercase text-slate-400">FDE READINESS STATUS</div>
          <div
            className={`font-display text-2xl font-bold ${
              evaluation.isFdeCareerReady ? 'text-emerald-300' : 'text-amber-300'
            }`}
          >
            {evaluation.isFdeCareerReady ? 'READY FOR FDE' : 'NOT YET READY'}
          </div>
          <div className="font-mono text-[11px] text-slate-400">
            {evaluation.readinessPassedCount} / {evaluation.readinessTotalCount} Gates Passed
          </div>
        </div>
      </div>

      {/* Main Split: 20 Competencies Matrix + Detailed Evidence Auditor */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: 20 Competencies List */}
        <div className="space-y-2 lg:col-span-5">
          {READINESS_COMPETENCIES.map((comp) => {
            const a = state.readiness[comp.id];
            const evOk = Boolean(
              a &&
                a.verifiedBySelfAudit &&
                (a.evidenceLinks.some((l) => l.trim().length > 4) || a.evidenceSummary.trim().length >= 25)
            );
            const passes = Boolean(a && a.score >= comp.minGate && evOk);
            const selected = comp.id === activeComp.id;
            const wing = WINGS_BY_ID[comp.wingId];

            return (
              <button
                key={comp.id}
                type="button"
                onClick={() => setSelectedId(comp.id)}
                className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition ${
                  selected
                    ? 'border-blue-400/60 bg-blue-600/15'
                    : passes
                      ? 'border-emerald-500/30 bg-emerald-500/[0.06] hover:bg-emerald-500/10'
                      : 'border-white/10 bg-[#141922] hover:border-white/20'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {passes ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  ) : (
                    <Lock className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                  )}
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-white">
                      {String(comp.number).padStart(2, '0')}. {comp.name}
                    </div>
                    <div className="flex items-center gap-1.5 font-mono text-[10px] text-slate-400">
                      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: wing.accentHex }} />
                      <span className="truncate">{comp.assessmentMethod}</span>
                    </div>
                  </div>
                </div>
                <div className="ml-2 shrink-0 text-right font-mono text-[11px]">
                  <span className={passes ? 'font-bold text-emerald-300' : 'text-slate-300'}>
                    {a?.score ?? 0}/5
                  </span>
                  <div className="text-[9px] text-slate-500">Min ≥{comp.minGate}</div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right: Active Competency Rubric & Evidence Audit Panel */}
        <div className="arch-panel-solid space-y-5 rounded-2xl p-6 lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-widest text-blue-400">
                COMPETENCY #{String(activeComp.number).padStart(2, '0')} · MIN GATE: {activeComp.minGate}/5
              </div>
              <h2 className="mt-1 font-display text-2xl font-bold text-white">{activeComp.name}</h2>
              <p className="mt-1 text-xs text-slate-400">
                <strong>Assessment Method:</strong> {activeComp.assessmentMethod}
              </p>
            </div>
            <span
              className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-bold ${
                activePasses
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                  : 'border-amber-500/40 bg-amber-500/10 text-amber-300'
              }`}
            >
              {activePasses ? 'GATE PASSED' : 'EVIDENCE / SCORE NEEDED'}
            </span>
          </div>

          {/* Required Evidence Callout */}
          <div className="rounded-xl border border-blue-500/25 bg-blue-500/[0.07] p-4">
            <div className="font-mono text-[10px] uppercase tracking-wider text-blue-300">
              REQUIRED DEMONSTRABLE EVIDENCE (PDF GATE)
            </div>
            <p className="mt-1 text-sm font-medium text-white">{activeComp.requiredEvidence}</p>
          </div>

          {/* 4-Level Rubric */}
          <div className="grid gap-2.5 sm:grid-cols-2">
            {[
              { label: 'Beginner (1)', text: activeComp.beginnerExpectations },
              { label: 'Intermediate (2–3)', text: activeComp.intermediateExpectations },
              { label: 'Advanced (4)', text: activeComp.advancedExpectations },
              { label: 'Production-Ready (5)', text: activeComp.productionReadyExpectations },
            ].map((r) => (
              <div key={r.label} className="rounded-xl border border-white/10 bg-[#0e131b] p-3">
                <div className="font-mono text-[10px] font-semibold uppercase text-slate-300">
                  {r.label}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">{r.text}</p>
              </div>
            ))}
          </div>

          {/* Score Selector (0-5) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-200">Your Self-Audited Competency Score</span>
              <span className="font-mono text-blue-300">
                Current: {activeAssess.score}/5 (Required: ≥{activeComp.minGate})
              </span>
            </div>
            <div className="grid grid-cols-6 gap-2">
              {([0, 1, 2, 3, 4, 5] as ProficiencyScore[]).map((sc) => (
                <button
                  key={sc}
                  type="button"
                  onClick={() => updateReadiness(activeComp.id, { score: sc })}
                  className={`rounded-xl border py-2.5 font-mono text-sm font-bold transition ${
                    activeAssess.score === sc
                      ? sc >= activeComp.minGate
                        ? 'border-emerald-400 bg-emerald-500/25 text-white'
                        : 'border-blue-400 bg-blue-500/25 text-white'
                      : 'border-white/10 bg-white/[0.02] text-slate-400 hover:border-white/25'
                  }`}
                >
                  {sc}
                </button>
              ))}
            </div>
          </div>

          {/* Evidence Summary & URLs */}
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                Concrete Evidence Summary (repos, deployed URLs, benchmark numbers, recorded demos)
              </label>
              <textarea
                rows={3}
                value={activeAssess.evidenceSummary}
                onChange={(e) => updateReadiness(activeComp.id, { evidenceSummary: e.target.value })}
                placeholder="Describe the exact deployed system, test results, C4/ADR links, or recorded client simulation proving this competency..."
                className="w-full rounded-xl border border-white/10 bg-[#0d1118] px-3.5 py-2.5 text-xs text-white placeholder:text-slate-600 focus:border-blue-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs text-slate-400">
                <Link2 className="h-3.5 w-3.5" /> Evidence Artifact URLs (GitHub, Live URL, Loom, Docs)
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  placeholder="https://github.com/you/... or https://loom.com/..."
                  className="flex-1 rounded-xl border border-white/10 bg-[#0d1118] px-3 py-2 text-xs text-white placeholder:text-slate-600 focus:border-blue-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddEvidenceLink}
                  className="flex items-center gap-1 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-white hover:bg-white/10"
                >
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              </div>
              {activeAssess.evidenceLinks.length > 0 && (
                <div className="mt-2 space-y-1">
                  {activeAssess.evidenceLinks.map((u, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between rounded-lg bg-[#0d1118] px-3 py-1.5 text-xs text-blue-300"
                    >
                      <a href={u} target="_blank" rel="noreferrer" className="truncate hover:underline">
                        {u}
                      </a>
                      <button
                        type="button"
                        onClick={() =>
                          updateReadiness(activeComp.id, {
                            evidenceLinks: activeAssess.evidenceLinks.filter((_, i) => i !== idx),
                          })
                        }
                        className="ml-2 text-slate-500 hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Honest Verification Toggle */}
            <div className="rounded-xl border border-white/10 bg-[#0e131b] p-4">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={activeAssess.verifiedBySelfAudit}
                  onChange={(e) =>
                    updateReadiness(activeComp.id, { verifiedBySelfAudit: e.target.checked })
                  }
                  className="mt-1 h-4 w-4 accent-emerald-500"
                />
                <div className="text-xs">
                  <div className="font-semibold text-white">
                    I verify this competency is backed by real, inspectable engineering/client evidence (not solely courses or certificates).
                  </div>
                  {!hasEvidence && activeAssess.verifiedBySelfAudit && (
                    <div className="mt-1 flex items-center gap-1.5 text-amber-300">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                      Attach an evidence URL or write at least 25 characters of concrete proof above to unlock this gate.
                    </div>
                  )}
                </div>
              </label>
            </div>
          </div>

          <div className="flex items-center gap-2 border-t border-white/10 pt-3 text-xs text-slate-400">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            All changes save immediately and recalculate Stage 7 FDE Headquarters eligibility live.
          </div>
        </div>
      </div>
    </div>
  );
};

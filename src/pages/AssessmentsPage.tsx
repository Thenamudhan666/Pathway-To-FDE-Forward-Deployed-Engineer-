import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  CheckSquare,
  ClipboardCheck,
  ExternalLink,
  ShieldCheck,
  Square,
} from 'lucide-react';
import { MODULES_BY_ID } from '@/data/seeds/seedLoader';
import { SELF_RATING_GATES, type VerificationGateDefinition } from '@/data/verificationGates';
import { useCareerStore } from '@/store/useCareerStore';

interface AssessmentsPageProps {
  onNavigate: (path: string) => void;
}

export const AssessmentsPage: React.FC<AssessmentsPageProps> = ({ onNavigate }) => {
  const { state, saveVerificationGate } = useCareerStore();
  const [openGateId, setOpenGateId] = useState<string>('gate-1');
  const [drafts, setDrafts] = useState<
    Record<
      string,
      {
        submissionText: string;
        repoOrLink: string;
        selfChecklist: Record<string, boolean>;
      }
    >
  >({});
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const getDraft = (gate: VerificationGateDefinition) => {
    if (drafts[gate.id]) return drafts[gate.id];
    const saved = state.mastery.verificationGates[gate.id];
    return {
      submissionText: saved?.submissionText || '',
      repoOrLink: saved?.repoOrLink || '',
      selfChecklist: saved?.selfChecklist || {},
    };
  };

  const updateDraft = (
    gate: VerificationGateDefinition,
    patch: Partial<{
      submissionText: string;
      repoOrLink: string;
      selfChecklist: Record<string, boolean>;
    }>
  ) => {
    const current = getDraft(gate);
    setDrafts((prev) => ({
      ...prev,
      [gate.id]: { ...current, ...patch },
    }));
  };

  const handleSubmitGate = async (
    gate: VerificationGateDefinition,
    mode: 'in_progress' | 'passed'
  ) => {
    setStatusMsg(null);
    const d = getDraft(gate);
    const maxPts = gate.rubricChecklist.reduce((s, r) => s + r.points, 0) || 100;
    const earned = gate.rubricChecklist.reduce(
      (s, r) => s + (d.selfChecklist[r.id] ? r.points : 0),
      0
    );
    const scorePct = Math.round((earned / maxPts) * 100);

    if (mode === 'passed') {
      if (d.submissionText.trim().length < 40 && !d.repoOrLink.trim()) {
        setStatusMsg(
          `Provide your solution text (>= 40 chars) or a GitHub/Artifact URL before passing ${gate.title}.`
        );
        return;
      }
      if (scorePct < 80) {
        setStatusMsg(
          `Self-audit checklist score is ${scorePct}% — you need >= 80% across passing criteria to pass ${gate.title}.`
        );
        return;
      }
    }

    await saveVerificationGate(gate.id, {
      submissionText: d.submissionText,
      repoOrLink: d.repoOrLink,
      selfChecklist: d.selfChecklist,
      scorePct,
      status: mode,
    });
    setStatusMsg(
      mode === 'passed'
        ? `PASSED ${gate.title} (${scorePct}%) — Headquarters unlock recorded!`
        : `Saved draft progress for ${gate.title}.`
    );
  };

  const passedGatesCount = Object.values(state.mastery.verificationGates).filter(
    (g) => g.status === 'passed'
  ).length;

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-5 sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-widest text-emerald-400">
            SELF-RATING &amp; VERIFICATION SUITE // PDF PAGES 3–4
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-white">
            FDE Verification Gates &amp; Assessments
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-slate-400">
            Prove real-world readiness across all 4 canonical FDE Verification Gates (Messy Data Webhook, HR RAG Security Debug, Logistics Mini-SOW, and Timed Mock Exams) plus view all module assessments.
          </p>
        </div>

        <div className="arch-panel-solid rounded-xl px-4 py-2 text-right font-mono">
          <div className="text-[10px] text-slate-400">VERIFICATION GATES PASSED</div>
          <div className="text-lg font-bold text-emerald-300">{passedGatesCount}/4</div>
        </div>
      </div>

      {statusMsg && (
        <div className="rounded-xl border border-blue-400/40 bg-blue-500/15 px-4 py-3 text-xs text-blue-100">
          {statusMsg}
        </div>
      )}

      {/* The 4 Self-Rating Verification Gates */}
      <div className="space-y-4">
        {SELF_RATING_GATES.map((gate) => {
          const saved = state.mastery.verificationGates[gate.id];
          const draft = getDraft(gate);
          const isOpen = openGateId === gate.id;
          const maxPts = gate.rubricChecklist.reduce((s, r) => s + r.points, 0) || 100;
          const earned = gate.rubricChecklist.reduce(
            (s, r) => s + (draft.selfChecklist[r.id] ? r.points : 0),
            0
          );
          const livePct = Math.round((earned / maxPts) * 100);

          return (
            <div
              key={gate.id}
              className={`arch-panel-solid rounded-2xl border transition ${
                saved?.status === 'passed'
                  ? 'border-emerald-500/45 bg-emerald-500/[0.04]'
                  : 'border-white/10'
              }`}
            >
              <button
                type="button"
                onClick={() => setOpenGateId(isOpen ? '' : gate.id)}
                className="flex w-full flex-wrap items-center justify-between gap-4 p-5 text-left"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
                    <span className="rounded bg-blue-500/15 px-2 py-0.5 font-bold text-blue-300">
                      {gate.pillarLabel}
                    </span>
                    <span className="rounded bg-white/5 px-2 py-0.5 text-slate-300">
                      {gate.submissionType}
                    </span>
                    {saved?.status === 'passed' && (
                      <span className="inline-flex items-center gap-1 rounded bg-emerald-500/20 px-2 py-0.5 font-bold text-emerald-300">
                        <ShieldCheck className="h-3 w-3" /> PASSED ({saved.scorePct}%)
                      </span>
                    )}
                  </div>
                  <h2 className="font-display text-lg font-bold text-white">{gate.title}</h2>
                </div>
                <span className="font-mono text-xs text-blue-300">
                  {isOpen ? 'Hide Workspace ▲' : 'Open Gate Workspace ▼'}
                </span>
              </button>

              {isOpen && (
                <div className="space-y-4 border-t border-white/[0.08] p-5">
                  <div className="rounded-xl border border-amber-400/25 bg-amber-500/[0.06] p-4">
                    <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-amber-300">
                      Scenario
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-200">{gate.scenario}</p>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-xl bg-[#0d1118] p-4 space-y-2">
                      <div className="font-mono text-[10px] uppercase tracking-wider text-blue-300">
                        Required Tasks
                      </div>
                      <ul className="space-y-1.5 text-xs text-slate-300">
                        {gate.tasks.map((t, i) => (
                          <li key={i}>
                            {i + 1}. {t}
                          </li>
                        ))}
                      </ul>
                      {gate.externalUrl && (
                        <a
                          href={gate.externalUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-blue-400 hover:underline"
                        >
                          Open External Benchmark Reference <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>

                    <div className="rounded-xl bg-[#0d1118] p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-300">
                          Self-Audit Passing Criteria
                        </span>
                        <span
                          className={`font-mono text-xs font-bold ${
                            livePct >= 80 ? 'text-emerald-400' : 'text-amber-300'
                          }`}
                        >
                          {livePct}% / 80% min
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        {gate.rubricChecklist.map((rc) => {
                          const checked = Boolean(draft.selfChecklist[rc.id]);
                          return (
                            <button
                              key={rc.id}
                              type="button"
                              onClick={() =>
                                updateDraft(gate, {
                                  selfChecklist: { ...draft.selfChecklist, [rc.id]: !checked },
                                })
                              }
                              className={`flex w-full items-start gap-2 rounded-lg border p-2 text-left text-xs transition ${
                                checked
                                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-100'
                                  : 'border-white/[0.07] bg-white/[0.02] text-slate-300 hover:border-white/20'
                              }`}
                            >
                              {checked ? (
                                <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                              ) : (
                                <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                              )}
                              <span className="flex-1">{rc.label}</span>
                              <span className="font-mono text-[10px] text-slate-400">
                                +{rc.points}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Submission Editor */}
                  <div className="space-y-3">
                    <div>
                      <label className="mb-1 block text-xs text-slate-300">
                        What to Submit: <span className="text-slate-400">{gate.whatToSubmit}</span>
                      </label>
                      <textarea
                        rows={7}
                        value={draft.submissionText}
                        onChange={(e) => updateDraft(gate, { submissionText: e.target.value })}
                        placeholder="Paste your FastAPI code + pytest tests, RAG root-cause + JSON schema, 1-page Mini-SOW, or Mock Exam scores + missed question breakdowns..."
                        className="w-full rounded-xl border border-white/10 bg-[#0d1118] p-3 font-mono text-xs text-white placeholder:text-slate-600 focus:border-blue-400 focus:outline-none"
                      />
                    </div>
                    <input
                      type="url"
                      value={draft.repoOrLink}
                      onChange={(e) => updateDraft(gate, { repoOrLink: e.target.value })}
                      placeholder="Optional GitHub Gist / Repo / Loom / Document URL"
                      className="w-full rounded-xl border border-white/10 bg-[#0d1118] px-3 py-2 text-xs text-white placeholder:text-slate-600"
                    />
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleSubmitGate(gate, 'passed')}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Verify &amp; Pass Gate ({livePct}%)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSubmitGate(gate, 'in_progress')}
                        className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs text-slate-200 hover:bg-white/10"
                      >
                        Save Draft
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Cross-Module Assessment History */}
      <section className="arch-panel-solid space-y-3 rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
            <ClipboardCheck className="h-5 w-5 text-blue-400" /> Module Assessment History (
            {state.mastery.assessmentResults.length})
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('/learn')}
            className="text-xs font-semibold text-blue-400 hover:underline"
          >
            Take Module Quiz in Studio →
          </button>
        </div>

        {state.mastery.assessmentResults.length === 0 ? (
          <p className="text-xs text-slate-400">
            No module assessments recorded yet. Open any skill&apos;s 8-Tab Mastery Studio → Assess tab to take its built-in verification quiz or log a code/simulation gate.
          </p>
        ) : (
          <div className="space-y-2">
            {state.mastery.assessmentResults.map((res) => {
              const mod = MODULES_BY_ID[res.moduleId];
              return (
                <div
                  key={res.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#0d1118] px-4 py-3 text-xs"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-blue-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-blue-300">
                        {res.moduleId}
                      </span>
                      <strong className="text-white">{mod?.skillName || res.moduleId}</strong>
                      <span className="font-mono text-[10px] uppercase text-slate-400">
                        {res.assessmentType.replace('_', ' ')}
                      </span>
                    </div>
                    {res.feedbackNotes && <div className="text-slate-400">{res.feedbackNotes}</div>}
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`font-mono text-sm font-bold ${
                        res.passed ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {res.scorePct}%
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigate(`/learn/${res.moduleId}`)}
                      className="inline-flex items-center gap-1 text-blue-400 hover:underline"
                    >
                      Studio <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

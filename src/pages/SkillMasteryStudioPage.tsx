import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Building2,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Clock,
  Code2,
  ExternalLink,
  FileText,
  GraduationCap,
  Hammer,
  HelpCircle,
  Lightbulb,
  Lock,
  Play,
  PlayCircle,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Square,
  Unlock,
  Youtube,
} from 'lucide-react';
import {
  ASSIGNMENTS_BY_MODULE,
  COURSES_BY_MODULE,
  DOCS_BY_MODULE,
  MODULES_BY_ID,
  PROBLEMS_BY_MODULE,
  PROBLEM_SETS_BY_MODULE,
  VIDEOS_BY_MODULE,
  deriveYouTubeEmbedUrl,
} from '@/data/seeds/seedLoader';
import { WINGS_BY_ID } from '@/data/wings';
import { getConceptKey } from '@/engines/completionGate';
import { classifyRevisionStatus } from '@/engines/revisionEngine';
import { useCareerStore } from '@/store/useCareerStore';
import {
  CONCEPT_SECTION_KEYS,
  CONCEPT_SECTION_LABELS,
  LEARNING_STAGE_LABELS,
  LEARNING_STAGE_ORDER,
  PILLAR_LABELS,
  PILLAR_TO_WING,
  type AssessmentResult,
  type CodingProblem,
  type LearningModule,
  type PracticalAssignment,
  type ProblemDifficulty,
} from '@/types/learning';

type StudioTab =
  | 'overview'
  | 'learn'
  | 'watch'
  | 'read'
  | 'practice'
  | 'build'
  | 'assess'
  | 'notes';

const TABS: Array<{ id: StudioTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'overview', label: '1. Overview', icon: BookOpen },
  { id: 'learn', label: '2. Learn', icon: CheckSquare },
  { id: 'watch', label: '3. Watch', icon: PlayCircle },
  { id: 'read', label: '4. Read', icon: FileText },
  { id: 'practice', label: '5. Practice', icon: Code2 },
  { id: 'build', label: '6. Build', icon: Hammer },
  { id: 'assess', label: '7. Assess', icon: ClipboardCheck },
  { id: 'notes', label: '8. Notes', icon: GraduationCap },
];

interface QuizQuestion {
  id: string;
  tag: string;
  prompt: string;
  options: string[];
  correctIndex: number;
}

// Deterministically builds a 5-question verification quiz from the module's real 8-section content
function buildModuleQuiz(mod: LearningModule): QuizQuestion[] {
  const f0 = mod.concepts.fundamentals[0] || `Core mechanics of ${mod.skillName}`;
  const i0 = mod.concepts.internals[0] || `Internal execution model of ${mod.skillName}`;
  const p0 = mod.concepts.productionConsiderations[0] || `Production reliability and SLO safeguards`;
  const m0 = mod.concepts.commonMistakes[0] || `Skipping error handling and edge-case validation`;
  const r0 = mod.concepts.realWorldApplications[0] || `Enterprise client deployment workflow`;

  return [
    {
      id: 'q1',
      tag: 'fundamentals',
      prompt: `Which statement accurately captures a core fundamental of ${mod.skillName}?`,
      options: [
        f0,
        'Watching video walkthroughs alone is sufficient for production readiness.',
        'Bypassing input validation and schema constraints improves enterprise reliability.',
        'Hardcoding environment credentials directly into source code simplifies deployments.',
      ],
      correctIndex: 0,
    },
    {
      id: 'q2',
      tag: 'internals',
      prompt: `Under the hood, what internal working mechanism must an FDE understand for ${mod.skillName}?`,
      options: [
        'Ignoring runtime behavior because abstractions never leak in production.',
        i0,
        'Disabling telemetry and tracing during pilot deployments.',
        'Relying purely on default development flags under client load.',
      ],
      correctIndex: 1,
    },
    {
      id: 'q3',
      tag: 'productionConsiderations',
      prompt: `Before promoting a ${mod.skillName} implementation to an enterprise client pilot, which production consideration applies?`,
      options: [
        'Skip automated tests until after full GA launch.',
        'Avoid documenting failure modes or rollback procedures.',
        p0,
        'Expose unfiltered debug stack traces to end users.',
      ],
      correctIndex: 2,
    },
    {
      id: 'q4',
      tag: 'commonMistakes',
      prompt: `Which pitfall is explicitly flagged as a common mistake to avoid in ${mod.skillName}?`,
      options: [
        'Writing clean unit tests and deterministic verification gates.',
        'Validating boundary payloads and handling transient errors gracefully.',
        'Measuring baseline metrics before claiming ROI.',
        m0,
      ],
      correctIndex: 3,
    },
    {
      id: 'q5',
      tag: 'realWorldApplications',
      prompt: `How does ${mod.skillName} show up in real-world Forward Deployed Engineering delivery?`,
      options: [
        r0,
        'Only in theoretical textbook proofs unrelated to client systems.',
        'By replacing all deterministic business logic with unverified prompts.',
        'By skipping discovery and shipping unrequested prototypes.',
      ],
      correctIndex: 0,
    },
  ];
}

interface SkillMasteryStudioPageProps {
  moduleId: string;
  onNavigate: (path: string) => void;
}

export const SkillMasteryStudioPage: React.FC<SkillMasteryStudioPageProps> = ({
  moduleId,
  onNavigate,
}) => {
  const {
    state,
    buildingBridge,
    toggleResourceProgress,
    logProblemAttempt,
    submitLabAssignment,
    recordAssessment,
    saveModuleNotes,
    requestFocusOnSite,
  } = useCareerStore();

  const mod = MODULES_BY_ID[moduleId];
  const [activeTab, setActiveTab] = useState<StudioTab>('overview');
  const [expandedVideoId, setExpandedVideoId] = useState<string | null>(null);
  const [videoMinutesInput, setVideoMinutesInput] = useState<Record<string, number>>({});

  // Practice Tab state
  const [probDiffFilter, setProbDiffFilter] = useState<'all' | ProblemDifficulty>('all');
  const [expandedProbId, setExpandedProbId] = useState<string | null>(null);
  const [revealedHints, setRevealedHints] = useState<Record<string, number>>({});
  const [timerRunningId, setTimerRunningId] = useState<string | null>(null);
  const [timerSeconds, setTimerSeconds] = useState<number>(0);
  const [attemptForm, setAttemptForm] = useState<{
    status: 'attempted' | 'passed' | 'failed';
    timeTakenMinutes: number;
    userComplexityAnswer: string;
    codeOrLink: string;
    personalNotes: string;
  }>({
    status: 'passed',
    timeTakenMinutes: 20,
    userComplexityAnswer: '',
    codeOrLink: '',
    personalNotes: '',
  });
  const [attemptError, setAttemptError] = useState<string | null>(null);

  // Build Tab state
  const [activeAssignId, setActiveAssignId] = useState<string | null>(null);
  const [assignForms, setAssignForms] = useState<
    Record<
      string,
      {
        githubUrl: string;
        deployedUrl: string;
        documentUrl: string;
        screenshotUrlsText: string;
        notes: string;
        rubricScores: Record<string, number>;
      }
    >
  >({});
  const [assignFeedback, setAssignFeedback] = useState<string | null>(null);

  // Assess Tab state
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmittedScore, setQuizSubmittedScore] = useState<number | null>(null);
  const [manualAssessType, setManualAssessType] =
    useState<AssessmentResult['assessmentType']>('code_gate');
  const [manualScore, setManualScore] = useState<number>(85);
  const [manualWeakTags, setManualWeakTags] = useState<string>('');
  const [manualFeedback, setManualFeedback] = useState<string>('');

  // Notes Tab state
  const [notesDraft, setNotesDraft] = useState<string>('');
  const [notesSavedToast, setNotesSavedToast] = useState(false);

  // Reset per-module UI state when switching module
  useEffect(() => {
    setNotesDraft(state.mastery?.moduleNotes?.[moduleId] || '');
    setQuizAnswers({});
    setQuizSubmittedScore(null);
    setExpandedVideoId(null);
    setExpandedProbId(null);
    setTimerRunningId(null);
    setTimerSeconds(0);
    setAttemptError(null);
    setAssignFeedback(null);
  }, [moduleId, state.mastery?.moduleNotes]);

  // Live stopwatch interval for Coding Practice
  useEffect(() => {
    if (!timerRunningId) return;
    const handle = window.setInterval(() => {
      setTimerSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(handle);
  }, [timerRunningId]);

  const videos = useMemo(
    () =>
      [...(VIDEOS_BY_MODULE[moduleId] || [])].sort((a, b) => {
        const sDiff = LEARNING_STAGE_ORDER.indexOf(a.stage) - LEARNING_STAGE_ORDER.indexOf(b.stage);
        return sDiff !== 0 ? sDiff : a.orderIndex - b.orderIndex;
      }),
    [moduleId]
  );
  const docs = useMemo(
    () =>
      [...(DOCS_BY_MODULE[moduleId] || [])].sort((a, b) => {
        const sDiff = LEARNING_STAGE_ORDER.indexOf(a.stage) - LEARNING_STAGE_ORDER.indexOf(b.stage);
        return sDiff !== 0 ? sDiff : a.orderIndex - b.orderIndex;
      }),
    [moduleId]
  );
  const courses = useMemo(() => COURSES_BY_MODULE[moduleId] || [], [moduleId]);
  const problemSets = useMemo(() => PROBLEM_SETS_BY_MODULE[moduleId] || [], [moduleId]);
  const problems = useMemo(
    () => [...(PROBLEMS_BY_MODULE[moduleId] || [])].sort((a, b) => a.orderIndex - b.orderIndex),
    [moduleId]
  );
  const assignments = useMemo(
    () => [...(ASSIGNMENTS_BY_MODULE[moduleId] || [])].sort((a, b) => a.level - b.level),
    [moduleId]
  );
  const quizQuestions = useMemo(() => (mod ? buildModuleQuiz(mod) : []), [mod]);

  if (!mod) {
    return (
      <div className="mx-auto max-w-4xl p-8 text-center">
        <h1 className="font-display text-2xl font-bold text-white">Module Not Found: {moduleId}</h1>
        <p className="mt-2 text-sm text-slate-400">
          Return to the 371-skill Mastery Curriculum Browser to choose a valid module.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('/learn')}
          className="mt-4 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
        >
          Back to Curriculum Browser
        </button>
      </div>
    );
  }

  const wingId = PILLAR_TO_WING[mod.pillar];
  const wing = WINGS_BY_ID[wingId];
  const gate = buildingBridge.moduleGates[mod.id];
  const mastery = state.mastery;
  const moduleAttempts = mastery.problemAttempts.filter((a) => a.moduleId === mod.id);
  const moduleAssessments = mastery.assessmentResults.filter((a) => a.moduleId === mod.id);
  const revSchedule = mastery.revisionSchedules[mod.id];

  const isResDone = (type: 'video' | 'doc' | 'course' | 'concept', id: string) =>
    Boolean(mastery.resourceProgress[`${mod.id}:${type}:${id}`]?.completed);

  const initAssignmentForm = (a: PracticalAssignment) => {
    if (assignForms[a.id]) return assignForms[a.id];
    const existing = mastery.labSubmissions[a.id];
    const defaultRubric: Record<string, number> = {};
    for (const r of a.rubric) {
      defaultRubric[r.criterion] = existing?.rubricScores?.[r.criterion] ?? r.maxPoints;
    }
    return {
      githubUrl: existing?.githubUrl || '',
      deployedUrl: existing?.deployedUrl || '',
      documentUrl: existing?.documentUrl || '',
      screenshotUrlsText: (existing?.screenshotUrls || []).join(', '),
      notes: existing?.notes || '',
      rubricScores: defaultRubric,
    };
  };

  const handleLogAttempt = async (prob: CodingProblem) => {
    setAttemptError(null);
    if (prob.requireComplexityExplanation && attemptForm.userComplexityAnswer.trim().length < 3) {
      setAttemptError(
        'Time & Space complexity explanation is required for this problem (e.g., "O(n) time, O(n) space using a hash map").'
      );
      return;
    }
    const mins =
      timerRunningId === prob.id && timerSeconds > 0
        ? Math.max(1, Math.round(timerSeconds / 60))
        : Math.max(1, attemptForm.timeTakenMinutes || prob.estimatedMinutes);

    await logProblemAttempt({
      problemId: prob.id,
      moduleId: mod.id,
      status: attemptForm.status,
      timeTakenMinutes: mins,
      userComplexityAnswer: attemptForm.userComplexityAnswer.trim() || undefined,
      codeOrLink: attemptForm.codeOrLink.trim() || undefined,
      personalNotes: attemptForm.personalNotes.trim(),
    });
    if (timerRunningId === prob.id) {
      setTimerRunningId(null);
      setTimerSeconds(0);
    }
    setAttemptForm({
      status: 'passed',
      timeTakenMinutes: prob.estimatedMinutes,
      userComplexityAnswer: '',
      codeOrLink: '',
      personalNotes: '',
    });
  };

  const handleSubmitAssignment = async (
    a: PracticalAssignment,
    targetStatus: 'draft' | 'passed'
  ) => {
    setAssignFeedback(null);
    const form = initAssignmentForm(a);
    const maxPts = a.rubric.reduce((s, r) => s + r.maxPoints, 0) || 100;
    const earnedPts = a.rubric.reduce(
      (s, r) => s + Math.min(r.maxPoints, Math.max(0, form.rubricScores[r.criterion] ?? 0)),
      0
    );
    const scorePct = Math.round((earnedPts / maxPts) * 100);
    const screenshots = form.screenshotUrlsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const hasEvidence = Boolean(
      form.githubUrl.trim() || form.deployedUrl.trim() || form.documentUrl.trim() || screenshots.length > 0
    );

    if (targetStatus === 'passed') {
      if (!hasEvidence) {
        setAssignFeedback(
          'Evidence required to pass: provide a GitHub Repo URL, Deployed URL, Document URL, or Screenshot URL.'
        );
        return;
      }
      if (scorePct < 75) {
        setAssignFeedback(
          `Rubric score is ${scorePct}% — you need >= 75% across rubric criteria to mark this practical assignment passed.`
        );
        return;
      }
    }

    await submitLabAssignment({
      assignmentId: a.id,
      moduleId: mod.id,
      githubUrl: form.githubUrl.trim() || undefined,
      deployedUrl: form.deployedUrl.trim() || undefined,
      documentUrl: form.documentUrl.trim() || undefined,
      screenshotUrls: screenshots,
      notes: form.notes.trim(),
      rubricScores: form.rubricScores,
      totalScorePct: scorePct,
      status: targetStatus,
    });
    setAssignFeedback(
      targetStatus === 'passed'
        ? `Passed ${a.title} (${scorePct}%) — Building & Hard Gate updated!`
        : `Saved draft for ${a.title}.`
    );
  };

  const handleGradeQuiz = async () => {
    let correct = 0;
    const weakTags: string[] = [];
    for (const q of quizQuestions) {
      if (quizAnswers[q.id] === q.correctIndex) {
        correct++;
      } else {
        weakTags.push(q.tag);
      }
    }
    const scorePct = Math.round((correct / quizQuestions.length) * 100);
    setQuizSubmittedScore(scorePct);
    await recordAssessment({
      moduleId: mod.id,
      assessmentType: 'concept_quiz',
      scorePct,
      passed: scorePct >= mod.gateRules.minAssessmentScorePct,
      weakTags,
      feedbackNotes: `Built-in 5-question verification quiz: ${correct}/${quizQuestions.length} correct.`,
    });
  };

  const handleRecordManualAssessment = async () => {
    const scorePct = Math.max(0, Math.min(100, manualScore));
    const weakTags = manualWeakTags
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    await recordAssessment({
      moduleId: mod.id,
      assessmentType: manualAssessType,
      scorePct,
      passed: scorePct >= mod.gateRules.minAssessmentScorePct,
      weakTags,
      feedbackNotes: manualFeedback.trim() || `Logged ${manualAssessType} result (${scorePct}%).`,
    });
    setManualWeakTags('');
    setManualFeedback('');
  };

  const handleSaveNotes = async () => {
    await saveModuleNotes(mod.id, notesDraft);
    setNotesSavedToast(true);
    setTimeout(() => setNotesSavedToast(false), 2200);
  };

  const filteredProblems =
    probDiffFilter === 'all' ? problems : problems.filter((p) => p.difficulty === probDiffFilter);

  const fmtTimer = (sec: number) =>
    `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

  return (
    <div className="mx-auto max-w-7xl space-y-5 p-5 sm:p-8">
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onNavigate('/learn')}
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#141922] px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> All 371 Skills
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              requestFocusOnSite(wingId);
              onNavigate('/');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/40 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/25"
          >
            <Building2 className="h-3.5 w-3.5" /> Inspect {wing.shortName} Wing in 3D
          </button>
        </div>
      </div>

      {/* Hero Header Card */}
      <section className="arch-panel-solid rounded-2xl border border-white/10 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="rounded px-2.5 py-0.5 font-mono text-xs font-bold"
                style={{ backgroundColor: wing.accentSoft, color: wing.accentHex }}
              >
                {mod.id}
              </span>
              <span className="rounded bg-white/5 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                {PILLAR_LABELS[mod.pillar]} · {mod.domain}
              </span>
              <span className="rounded bg-white/5 px-2 py-0.5 font-mono text-[10px] uppercase text-slate-400">
                {mod.category.replace('_', ' ')} · {mod.difficulty}
              </span>
              {mod.populationState === 'populated_verified' ? (
                <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                  <ShieldCheck className="h-3 w-3" /> VERIFIED SOURCES
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] text-amber-300">
                  <ShieldAlert className="h-3 w-3" /> DRAFT — OPTIONAL LINKS
                </span>
              )}
            </div>
            <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
              {mod.skillName}
            </h1>
            <p className="max-w-3xl text-sm text-slate-300">{mod.overview.expectedOutcome}</p>
          </div>

          <div className="flex flex-col items-end gap-1.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs font-bold ${
                gate?.status === 'completed'
                  ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-300'
                  : gate?.status === 'practice_locked'
                    ? 'border-amber-400/50 bg-amber-500/15 text-amber-300'
                    : gate?.status === 'in_progress'
                      ? 'border-blue-400/40 bg-blue-500/15 text-blue-300'
                      : 'border-white/10 bg-white/5 text-slate-400'
              }`}
            >
              {gate?.status === 'practice_locked' && <Lock className="h-3.5 w-3.5" />}
              {gate?.status === 'completed' && <CheckCircle2 className="h-3.5 w-3.5" />}
              {gate?.status?.toUpperCase().replace('_', ' ') || 'NOT STARTED'} ·{' '}
              {gate?.completionPct || 0}%
            </span>
            <div className="flex items-center gap-3 font-mono text-[10px] text-slate-400">
              <span>T1 Learn: {gate?.tier1LearningPct || 0}%</span>
              <span>T2 Practice: {gate?.tier2PracticePct || 0}%</span>
              <span>T3 Mastery: {gate?.tier3MasteryPct || 0}%</span>
            </div>
          </div>
        </div>

        {/* Hard Completion Gate Status Banner (Always Visible!) */}
        {gate && (
          <div
            className={`mt-5 rounded-xl border p-4 ${
              gate.status === 'completed'
                ? 'border-emerald-500/40 bg-emerald-500/10'
                : gate.status === 'practice_locked'
                  ? 'border-amber-500/50 bg-amber-500/10'
                  : 'border-white/10 bg-[#0d1118]'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider">
                {gate.status === 'completed' ? (
                  <span className="flex items-center gap-1.5 text-emerald-300">
                    <CheckCircle2 className="h-4 w-4" /> HARD COMPLETION GATE PASSED — SKILL MASTERED
                  </span>
                ) : gate.status === 'practice_locked' ? (
                  <span className="flex items-center gap-1.5 text-amber-300">
                    <Lock className="h-4 w-4" /> PRACTICE LOCKED — WATCHING VIDEOS ALONE CANNOT COMPLETE THIS MODULE
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5 text-slate-200">
                    <AlertTriangle className="h-4 w-4 text-blue-400" /> HARD COMPLETION GATE REQUIREMENTS ({gate.missingRequirements.length} REMAINING)
                  </span>
                )}
              </div>
              <span className="font-mono text-[10px] text-slate-400">
                Feeds 3D Headquarters → {wing.name}
              </span>
            </div>

            {gate.missingRequirements.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-2">
                {gate.missingRequirements.map((req, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-black/30 px-2.5 py-1 text-xs text-slate-200"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                    {req}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* 8-Tab Navigation Bar */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition ${
                active
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20'
                  : 'border border-white/10 bg-[#141922] text-slate-300 hover:bg-white/[0.08] hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
              {tab.id === 'watch' && (
                <span className="rounded bg-black/25 px-1.5 font-mono text-[10px]">{videos.length}</span>
              )}
              {tab.id === 'read' && (
                <span className="rounded bg-black/25 px-1.5 font-mono text-[10px]">
                  {docs.length + courses.length}
                </span>
              )}
              {tab.id === 'practice' && (
                <span className="rounded bg-black/25 px-1.5 font-mono text-[10px]">
                  {gate?.problemsPassed || 0}/{problems.length}
                </span>
              )}
              {tab.id === 'build' && (
                <span className="rounded bg-black/25 px-1.5 font-mono text-[10px]">
                  {assignments.length}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ==================== TAB 1: OVERVIEW ==================== */}
      {activeTab === 'overview' && (
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="space-y-5 lg:col-span-2">
            <div className="arch-panel-solid rounded-2xl p-5">
              <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-blue-300">
                Why This Matters for a Forward Deployed Engineer
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-200">
                {mod.overview.whyItMattersForFDE}
              </p>
            </div>

            <div className="arch-panel-solid rounded-2xl p-5">
              <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-violet-300">
                Real-World Enterprise Usage
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-200">
                {mod.overview.realWorldUsage}
              </p>
            </div>

            <div className="arch-panel-solid rounded-2xl p-5">
              <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-300">
                Expected Engineering Outcome
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-200">
                {mod.overview.expectedOutcome}
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <div className="arch-panel-solid rounded-2xl p-5">
              <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-300">
                Prerequisites ({mod.prerequisites.length})
              </h2>
              {mod.prerequisites.length === 0 ? (
                <p className="mt-2 text-xs text-slate-400">
                  Foundational entry skill — no prior module prerequisites required.
                </p>
              ) : (
                <div className="mt-3 flex flex-wrap gap-2">
                  {mod.prerequisites.map((pid) => {
                    const pMod = MODULES_BY_ID[pid];
                    const pGate = buildingBridge.moduleGates[pid];
                    return (
                      <button
                        key={pid}
                        type="button"
                        onClick={() => pMod && onNavigate(`/learn/${pid}`)}
                        className={`rounded-lg border px-2.5 py-1.5 text-left text-xs transition ${
                          pGate?.status === 'completed'
                            ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
                            : 'border-white/10 bg-white/[0.04] text-slate-200 hover:border-blue-400/50'
                        }`}
                      >
                        <div className="font-mono text-[10px] font-bold">{pid}</div>
                        <div>{pMod?.skillName || pid}</div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="arch-panel-solid rounded-2xl p-5 space-y-2.5">
              <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-300">
                Completion Gate Rules
              </h2>
              <ul className="space-y-1.5 text-xs text-slate-300">
                <li>
                  • Verified Mandatory Videos/Docs:{' '}
                  <strong className="text-white">
                    {gate?.mandatoryResourcesDone}/{gate?.mandatoryResourcesTotal}
                  </strong>
                </li>
                <li>
                  • Concept Checklist Target:{' '}
                  <strong className="text-white">
                    {gate?.conceptsPct}% / {mod.gateRules.minConceptChecklistPct}%
                  </strong>
                </li>
                <li>
                  • Coding Problems Required:{' '}
                  <strong className="text-white">
                    {gate?.problemsPassed}/{mod.gateRules.requiredProblemsTotal}
                  </strong>
                </li>
                <li>
                  • Practical Assignment Min Level:{' '}
                  <strong className="text-white">
                    Level {mod.gateRules.requireAssignmentLevelMin}+ (Current: L
                    {gate?.highestPassedAssignmentLevel || 0})
                  </strong>
                </li>
                <li>
                  • Assessment Passing Threshold:{' '}
                  <strong className="text-white">
                    {mod.gateRules.minAssessmentScorePct}% (Best:{' '}
                    {gate?.bestAssessmentScore !== null ? `${gate?.bestAssessmentScore}%` : '—'})
                  </strong>
                </li>
                <li>
                  • Personal Revision Notes:{' '}
                  <strong className={gate?.hasRevisionNotes ? 'text-emerald-400' : 'text-amber-300'}>
                    {gate?.hasRevisionNotes ? 'Verified (>= 20 chars)' : 'Required (>= 20 chars)'}
                  </strong>
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 2: LEARN (8-SECTION CONCEPT CHECKLIST) ==================== */}
      {activeTab === 'learn' && (
        <div className="space-y-4">
          <div className="arch-panel-solid flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4">
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                8-Section Engineering Concept Checklist
              </h2>
              <p className="text-xs text-slate-400">
                Check off each sub-concept only when you can explain it aloud and apply it from memory. Target: {mod.gateRules.minConceptChecklistPct}%.
              </p>
            </div>
            <div className="font-mono text-sm font-bold text-blue-300">
              {gate?.conceptsDone}/{gate?.conceptsTotal} Checked ({gate?.conceptsPct}%)
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {CONCEPT_SECTION_KEYS.map((sectionKey) => {
              const items = mod.concepts[sectionKey] || [];
              const doneInSection = items.filter((_, idx) =>
                isResDone('concept', getConceptKey(sectionKey, idx))
              ).length;

              return (
                <div key={sectionKey} className="arch-panel-solid rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between border-b border-white/[0.07] pb-2">
                    <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-blue-300">
                      {CONCEPT_SECTION_LABELS[sectionKey]}
                    </h3>
                    <span className="font-mono text-[10px] text-slate-400">
                      {doneInSection}/{items.length}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {items.map((text, idx) => {
                      const cKey = getConceptKey(sectionKey, idx);
                      const checked = isResDone('concept', cKey);
                      return (
                        <button
                          key={cKey}
                          type="button"
                          onClick={() => toggleResourceProgress(mod.id, 'concept', cKey, 5)}
                          className={`flex w-full items-start gap-2.5 rounded-xl border p-2.5 text-left text-xs transition ${
                            checked
                              ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-100'
                              : 'border-white/[0.07] bg-[#0d1118] text-slate-300 hover:border-blue-400/40'
                          }`}
                        >
                          {checked ? (
                            <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                          ) : (
                            <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                          )}
                          <span className="leading-relaxed">{text}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== TAB 3: WATCH (STAGED VIDEOS + YOUTUBE EMBED) ==================== */}
      {activeTab === 'watch' && (
        <div className="space-y-4">
          <div className="arch-panel-solid flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Staged Video Curriculum (Stages 1 → 8)
              </h2>
              <p className="text-xs text-slate-400">
                Videos play cleanly via privacy-enhanced YouTube embeds (`youtube-nocookie.com`) or open at their verified source. Remember: watching videos unlocks Foundation progress only — never full completion.
              </p>
            </div>
            <span className="font-mono text-xs text-slate-300">
              {videos.filter((v) => isResDone('video', v.id)).length}/{videos.length} watched
            </span>
          </div>

          {videos.map((vid) => {
            const watched = isResDone('video', vid.id);
            const embedUrl = vid.embeddableUrl || deriveYouTubeEmbedUrl(vid.url);
            const playerOpen = expandedVideoId === vid.id;
            const verified = vid.verification?.verified === true;

            return (
              <div
                key={vid.id}
                className={`arch-panel-solid rounded-2xl border p-5 transition ${
                  watched ? 'border-emerald-500/40 bg-emerald-500/[0.04]' : 'border-white/10'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-2 flex-1 min-w-[260px]">
                    <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
                      <span className="rounded bg-blue-500/15 px-2 py-0.5 font-semibold text-blue-300">
                        {LEARNING_STAGE_LABELS[vid.stage]}
                      </span>
                      <span
                        className={`rounded px-2 py-0.5 font-semibold ${
                          vid.isPrimary
                            ? 'bg-violet-500/20 text-violet-200'
                            : 'bg-white/5 text-slate-400'
                        }`}
                      >
                        {vid.isPrimary ? 'PRIMARY' : 'ALTERNATIVE'}
                      </span>
                      <span className="rounded bg-white/5 px-2 py-0.5 uppercase text-slate-300">
                        {vid.pricing}
                      </span>
                      {verified ? (
                        <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-2 py-0.5 text-emerald-300">
                          <ShieldCheck className="h-3 w-3" />
                          Verified {vid.verification.lastCheckedAt || ''}
                          {vid.isMandatory ? ' · MANDATORY' : ' · OPTIONAL'}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded bg-amber-500/15 px-2 py-0.5 text-amber-300">
                          <ShieldAlert className="h-3 w-3" /> Unverified — Optional
                        </span>
                      )}
                      {vid.durationText && (
                        <span className="rounded bg-white/5 px-2 py-0.5 text-slate-300">
                          {vid.durationText}
                        </span>
                      )}
                    </div>

                    <h3 className="font-display text-base font-bold text-white">{vid.title}</h3>
                    <div className="text-xs text-slate-400">
                      Instructor / Org: <strong className="text-slate-200">{vid.instructorOrOrg}</strong>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-300">{vid.whyRecommended}</p>

                    {vid.topicsCovered.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {vid.topicsCovered.map((t) => (
                          <span
                            key={t}
                            className="rounded-md bg-white/[0.04] px-2 py-0.5 text-[11px] text-slate-300"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    )}

                    {vid.chapters.length > 0 && (
                      <div className="mt-2 rounded-xl border border-white/[0.06] bg-[#0d1118] p-3">
                        <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                          Verified Chapters
                        </div>
                        <div className="mt-1.5 flex flex-wrap gap-2">
                          {vid.chapters.map((ch, idx) => (
                            <span
                              key={idx}
                              className="rounded bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-slate-300"
                            >
                              <strong className="text-blue-300">{ch.timestamp}</strong> {ch.label}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Controls */}
                  <div className="flex flex-col items-stretch gap-2 sm:w-56">
                    {embedUrl && (
                      <button
                        type="button"
                        onClick={() => setExpandedVideoId(playerOpen ? null : vid.id)}
                        className="flex items-center justify-center gap-1.5 rounded-xl bg-red-600/20 border border-red-500/40 px-3 py-2 text-xs font-semibold text-red-200 transition hover:bg-red-600/30"
                      >
                        <Youtube className="h-4 w-4" />
                        {playerOpen ? 'Hide Embedded Player' : 'Watch Inline'}
                      </button>
                    )}

                    <a
                      href={vid.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/10"
                    >
                      Open Source <ExternalLink className="h-3.5 w-3.5" />
                    </a>

                    <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#0d1118] px-2.5 py-1.5">
                      <span className="font-mono text-[10px] text-slate-400">Min:</span>
                      <input
                        type="number"
                        min={0}
                        max={600}
                        value={videoMinutesInput[vid.id] ?? 30}
                        onChange={(e) =>
                          setVideoMinutesInput((prev) => ({
                            ...prev,
                            [vid.id]: Math.max(0, Number(e.target.value) || 0),
                          }))
                        }
                        className="w-full bg-transparent text-right font-mono text-xs text-white focus:outline-none"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        toggleResourceProgress(
                          mod.id,
                          'video',
                          vid.id,
                          videoMinutesInput[vid.id] ?? 30
                        )
                      }
                      className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                        watched
                          ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                          : 'bg-blue-600 text-white hover:bg-blue-500'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {watched ? 'Watched (Undo)' : 'Mark Watched'}
                    </button>
                  </div>
                </div>

                {/* Inline Privacy-Enhanced YouTube Player */}
                {playerOpen && embedUrl && (
                  <div className="mt-4 overflow-hidden rounded-xl border border-white/15 bg-black">
                    <div className="aspect-video w-full">
                      <iframe
                        src={embedUrl}
                        title={vid.title}
                        className="h-full w-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ==================== TAB 4: READ (DOCS & COURSES) ==================== */}
      {activeTab === 'read' && (
        <div className="space-y-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-white">
                Official Documentation, Guides &amp; Technical References ({docs.length})
              </h2>
              <span className="font-mono text-xs text-slate-400">
                {docs.filter((d) => isResDone('doc', d.id)).length}/{docs.length} read
              </span>
            </div>

            {docs.map((doc) => {
              const readDone = isResDone('doc', doc.id);
              const verified = doc.verification?.verified === true;
              return (
                <div
                  key={doc.id}
                  className={`arch-panel-solid flex flex-wrap items-start justify-between gap-4 rounded-2xl border p-5 transition ${
                    readDone ? 'border-emerald-500/40 bg-emerald-500/[0.04]' : 'border-white/10'
                  }`}
                >
                  <div className="space-y-2 flex-1 min-w-[260px]">
                    <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
                      <span className="rounded bg-blue-500/15 px-2 py-0.5 text-blue-300">
                        {LEARNING_STAGE_LABELS[doc.stage]}
                      </span>
                      <span
                        className={`rounded px-2 py-0.5 uppercase font-semibold ${
                          doc.priority === 'must_read'
                            ? 'bg-rose-500/20 text-rose-200'
                            : 'bg-white/5 text-slate-300'
                        }`}
                      >
                        {doc.priority.replace('_', ' ')}
                      </span>
                      <span className="rounded bg-white/5 px-2 py-0.5 uppercase text-slate-400">
                        {doc.resourceType.replace('_', ' ')}
                      </span>
                      {verified ? (
                        <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-2 py-0.5 text-emerald-300">
                          <ShieldCheck className="h-3 w-3" />
                          Verified {doc.verification.lastCheckedAt || ''}
                          {doc.isMandatory ? ' · MANDATORY' : ' · OPTIONAL'}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded bg-amber-500/15 px-2 py-0.5 text-amber-300">
                          <ShieldAlert className="h-3 w-3" /> Unverified — Optional
                        </span>
                      )}
                    </div>

                    <h3 className="font-display text-base font-bold text-white">{doc.title}</h3>
                    <div className="text-xs text-slate-400">
                      Author / Publisher: <strong className="text-slate-200">{doc.authorOrOrg}</strong>
                    </div>
                    <p className="text-xs text-slate-300">{doc.expectedOutcome}</p>

                    {doc.relevantSections.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {doc.relevantSections.map((sec) => (
                          <span
                            key={sec}
                            className="rounded-md bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-slate-300"
                          >
                            § {sec}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-2 sm:w-48">
                    <a
                      href={doc.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-medium text-blue-300 transition hover:bg-white/10"
                    >
                      Open Documentation <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => toggleResourceProgress(mod.id, 'doc', doc.id, 20)}
                      className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                        readDone
                          ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                          : 'bg-blue-600 text-white hover:bg-blue-500'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {readDone ? 'Read (Undo)' : 'Mark Read'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {courses.length > 0 && (
            <div className="space-y-3">
              <h2 className="font-display text-lg font-bold text-white">
                Linked Structured Courses ({courses.length})
              </h2>
              {courses.map((crs) => {
                const crsDone = isResDone('course', crs.id);
                return (
                  <div
                    key={crs.id}
                    className="arch-panel-solid flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-violet-400/25 p-5"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 font-mono text-[10px]">
                        <span className="rounded bg-violet-500/20 px-2 py-0.5 text-violet-200">
                          {crs.provider}
                        </span>
                        <span className="uppercase text-slate-400">{crs.pricing}</span>
                        {crs.offersCertificate && (
                          <span className="text-emerald-300">Certificate Available</span>
                        )}
                      </div>
                      <h3 className="font-display text-base font-bold text-white">{crs.title}</h3>
                      <p className="text-xs text-slate-400">Instructor: {crs.instructor}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <a
                        href={crs.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-blue-300 hover:bg-white/10"
                      >
                        Open Course <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() =>
                          toggleResourceProgress(
                            mod.id,
                            'course',
                            crs.id,
                            (crs.estimatedHours || 2) * 60
                          )
                        }
                        className={`rounded-xl px-3 py-2 text-xs font-semibold ${
                          crsDone
                            ? 'bg-emerald-600 text-white'
                            : 'bg-violet-600 text-white hover:bg-violet-500'
                        }`}
                      >
                        {crsDone ? 'Completed' : 'Mark Completed'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 5: PRACTICE (CODING PROBLEM TRACKER + LOCKED SOLUTIONS) ==================== */}
      {activeTab === 'practice' && (
        <div className="space-y-4">
          {problems.length === 0 ? (
            <div className="arch-panel-solid rounded-2xl border border-blue-400/25 p-6 text-center space-y-3">
              <Hammer className="mx-auto h-8 w-8 text-blue-400" />
              <h2 className="font-display text-xl font-bold text-white">
                Applied Engineering Practice Track ({mod.category.replace('_', ' ')})
              </h2>
              <p className="mx-auto max-w-2xl text-sm text-slate-400">
                This module intentionally has 0 algorithmic puzzle problems so you never waste time on irrelevant coding bloat. Your practical mastery gate is verified via real Level {mod.gateRules.requireAssignmentLevelMin}+ Engineering Builds, Simulations, and Assessments.
              </p>
              <div className="flex justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('build')}
                  className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
                >
                  Open Practical Assignments (Build Tab) →
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('assess')}
                  className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
                >
                  Open Assessment Tab →
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="arch-panel-solid flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4">
                <div>
                  <h2 className="font-display text-lg font-bold text-white">
                    {problemSets[0]?.title || `${mod.skillName} Problem Set`}
                  </h2>
                  <p className="text-xs text-slate-400">
                    Solutions stay strictly locked until you log at least 1 attempt. Log time taken and complexity analysis to unlock solutions and advance the Hard Gate.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                  <span className="rounded-lg bg-emerald-500/15 px-2.5 py-1 text-emerald-300">
                    E: {gate?.passedByDifficulty.easy}/{gate?.requiredByDifficulty.easy}
                  </span>
                  <span className="rounded-lg bg-amber-500/15 px-2.5 py-1 text-amber-300">
                    M: {gate?.passedByDifficulty.medium}/{gate?.requiredByDifficulty.medium}
                  </span>
                  <span className="rounded-lg bg-rose-500/15 px-2.5 py-1 text-rose-300">
                    H: {gate?.passedByDifficulty.hard}/{gate?.requiredByDifficulty.hard}
                  </span>
                </div>
              </div>

              {/* Difficulty Filters */}
              <div className="flex flex-wrap gap-1.5">
                {(['all', 'easy', 'medium', 'hard'] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setProbDiffFilter(d)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-semibold uppercase transition ${
                      probDiffFilter === d
                        ? 'bg-blue-600 text-white'
                        : 'border border-white/10 bg-[#141922] text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {d} ({d === 'all' ? problems.length : problems.filter((p) => p.difficulty === d).length})
                  </button>
                ))}
              </div>

              <div className="space-y-3">
                {filteredProblems.map((prob) => {
                  const pAttempts = moduleAttempts.filter((a) => a.problemId === prob.id);
                  const passed = pAttempts.some((a) => a.status === 'passed');
                  const isOpen = expandedProbId === prob.id;
                  const solutionUnlocked = pAttempts.length >= 1;
                  const hintCount = revealedHints[prob.id] || 0;

                  return (
                    <div
                      key={prob.id}
                      className={`arch-panel-solid rounded-2xl border transition ${
                        passed ? 'border-emerald-500/40 bg-emerald-500/[0.04]' : 'border-white/10'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setExpandedProbId(isOpen ? null : prob.id);
                          setAttemptError(null);
                          setAttemptForm((f) => ({ ...f, timeTakenMinutes: prob.estimatedMinutes }));
                        }}
                        className="flex w-full items-center justify-between gap-4 p-4 text-left"
                      >
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="font-mono text-xs text-slate-500">
                            #{String(prob.orderIndex).padStart(2, '0')}
                          </span>
                          <span
                            className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                              prob.difficulty === 'easy'
                                ? 'bg-emerald-500/15 text-emerald-300'
                                : prob.difficulty === 'medium'
                                  ? 'bg-amber-500/15 text-amber-300'
                                  : 'bg-rose-500/15 text-rose-300'
                            }`}
                          >
                            {prob.difficulty}
                          </span>
                          <span className="font-display text-sm font-bold text-white">
                            {prob.title}
                          </span>
                          <span className="rounded bg-white/5 px-2 py-0.5 font-mono text-[10px] uppercase text-slate-400">
                            {prob.source.replace('_', ' ')}
                          </span>
                          {passed && (
                            <span className="inline-flex items-center gap-1 rounded bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                              <CheckCircle2 className="h-3 w-3" /> PASSED
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-3 font-mono text-[11px] text-slate-400">
                          <span>~{prob.estimatedMinutes}m</span>
                          <span>{pAttempts.length} att</span>
                          {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        </div>
                      </button>

                      {isOpen && (
                        <div className="border-t border-white/[0.08] p-5 space-y-5">
                          <div className="flex flex-wrap items-start justify-between gap-4">
                            <div className="space-y-2 flex-1 min-w-[260px]">
                              <p className="text-sm leading-relaxed text-slate-200">{prob.summary}</p>
                              <div className="flex flex-wrap gap-1.5">
                                {prob.conceptsTested.map((c) => (
                                  <span
                                    key={c}
                                    className="rounded bg-blue-500/10 px-2 py-0.5 font-mono text-[10px] text-blue-300"
                                  >
                                    {c}
                                  </span>
                                ))}
                              </div>
                              {prob.url && (
                                <a
                                  href={prob.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1.5 pt-1 text-xs font-semibold text-blue-400 hover:underline"
                                >
                                  Open on {prob.source} <ExternalLink className="h-3.5 w-3.5" />
                                </a>
                              )}
                            </div>

                            {/* Live Stopwatch Timer */}
                            <div className="rounded-xl border border-white/10 bg-[#0d1118] p-3 text-center sm:w-52">
                              <div className="font-mono text-[10px] text-slate-400">
                                PROBLEM TIMER
                              </div>
                              <div className="mt-1 font-mono text-2xl font-bold text-white">
                                {timerRunningId === prob.id ? fmtTimer(timerSeconds) : '00:00'}
                              </div>
                              <div className="mt-2 flex justify-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (timerRunningId === prob.id) {
                                      setTimerRunningId(null);
                                    } else {
                                      setTimerSeconds(0);
                                      setTimerRunningId(prob.id);
                                    }
                                  }}
                                  className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-blue-500"
                                >
                                  <Play className="h-3 w-3" />
                                  {timerRunningId === prob.id ? 'Pause' : 'Start'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setTimerRunningId(null);
                                    setTimerSeconds(0);
                                  }}
                                  className="rounded-lg border border-white/10 px-2 py-1 text-[11px] text-slate-300 hover:bg-white/10"
                                >
                                  <RotateCcw className="h-3 w-3" />
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* Step-by-Step Hints */}
                          {prob.hints.length > 0 && (
                            <div className="rounded-xl border border-white/[0.08] bg-[#0d1118] p-3.5 space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-amber-300">
                                  <Lightbulb className="h-3.5 w-3.5" /> Hints ({hintCount}/{prob.hints.length})
                                </span>
                                {hintCount < prob.hints.length && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setRevealedHints((prev) => ({
                                        ...prev,
                                        [prob.id]: (prev[prob.id] || 0) + 1,
                                      }))
                                    }
                                    className="rounded-lg border border-amber-400/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-200 hover:bg-amber-500/20"
                                  >
                                    Reveal Next Hint
                                  </button>
                                )}
                              </div>
                              {hintCount > 0 && (
                                <ul className="space-y-1 text-xs text-slate-300">
                                  {prob.hints.slice(0, hintCount).map((h, idx) => (
                                    <li key={idx}>
                                      <strong className="text-amber-300">Hint {idx + 1}:</strong> {h}
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          )}

                          {/* Attempt Logger Form */}
                          <div className="rounded-xl border border-white/10 bg-[#141a24] p-4 space-y-3">
                            <div className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-200">
                              Log Practice Attempt
                            </div>
                            <div className="grid gap-3 sm:grid-cols-3">
                              <div>
                                <label className="mb-1 block text-[11px] text-slate-400">Outcome</label>
                                <select
                                  value={attemptForm.status}
                                  onChange={(e) =>
                                    setAttemptForm((f) => ({
                                      ...f,
                                      status: e.target.value as 'attempted' | 'passed' | 'failed',
                                    }))
                                  }
                                  className="w-full rounded-lg border border-white/10 bg-[#0d1118] px-2.5 py-2 text-xs text-white"
                                >
                                  <option value="passed">Passed</option>
                                  <option value="attempted">Attempted (In Progress)</option>
                                  <option value="failed">Failed (Need Review)</option>
                                </select>
                              </div>
                              <div>
                                <label className="mb-1 block text-[11px] text-slate-400">
                                  Time Taken (min)
                                </label>
                                <input
                                  type="number"
                                  min={1}
                                  max={300}
                                  value={attemptForm.timeTakenMinutes}
                                  onChange={(e) =>
                                    setAttemptForm((f) => ({
                                      ...f,
                                      timeTakenMinutes: Math.max(1, Number(e.target.value) || 1),
                                    }))
                                  }
                                  className="w-full rounded-lg border border-white/10 bg-[#0d1118] px-2.5 py-2 text-xs text-white"
                                />
                              </div>
                              <div>
                                <label className="mb-1 block text-[11px] text-slate-400">
                                  Code / Solution URL (Optional)
                                </label>
                                <input
                                  type="text"
                                  value={attemptForm.codeOrLink}
                                  onChange={(e) =>
                                    setAttemptForm((f) => ({ ...f, codeOrLink: e.target.value }))
                                  }
                                  placeholder="https://github.com/... or gist"
                                  className="w-full rounded-lg border border-white/10 bg-[#0d1118] px-2.5 py-2 text-xs text-white placeholder:text-slate-600"
                                />
                              </div>
                            </div>

                            <div>
                              <label className="mb-1 block text-[11px] text-slate-400">
                                Time &amp; Space Complexity Analysis{' '}
                                {prob.requireComplexityExplanation ? '(Required)' : '(Optional)'}
                              </label>
                              <input
                                type="text"
                                value={attemptForm.userComplexityAnswer}
                                onChange={(e) =>
                                  setAttemptForm((f) => ({
                                    ...f,
                                    userComplexityAnswer: e.target.value,
                                  }))
                                }
                                placeholder="e.g. O(n) time, O(n) space via single-pass hash map"
                                className="w-full rounded-lg border border-white/10 bg-[#0d1118] px-3 py-2 text-xs text-white placeholder:text-slate-600"
                              />
                            </div>

                            <div>
                              <label className="mb-1 block text-[11px] text-slate-400">
                                Personal Notes / Edge Cases Caught
                              </label>
                              <textarea
                                rows={2}
                                value={attemptForm.personalNotes}
                                onChange={(e) =>
                                  setAttemptForm((f) => ({ ...f, personalNotes: e.target.value }))
                                }
                                placeholder="Note edge cases, bugs fixed, or pattern takeaway..."
                                className="w-full rounded-lg border border-white/10 bg-[#0d1118] px-3 py-2 text-xs text-white placeholder:text-slate-600"
                              />
                            </div>

                            {attemptError && (
                              <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
                                {attemptError}
                              </div>
                            )}

                            <button
                              type="button"
                              onClick={() => handleLogAttempt(prob)}
                              className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-500"
                            >
                              Log Attempt &amp; Update Gate
                            </button>
                          </div>

                          {/* Locked Solution Explanation (STRICTLY locked until attempts >= 1) */}
                          <div
                            className={`rounded-xl border p-4 ${
                              solutionUnlocked
                                ? 'border-emerald-500/35 bg-emerald-500/[0.06]'
                                : 'border-white/10 bg-black/30'
                            }`}
                          >
                            <div className="flex items-center gap-2 font-mono text-xs font-semibold">
                              {solutionUnlocked ? (
                                <>
                                  <Unlock className="h-4 w-4 text-emerald-400" />
                                  <span className="text-emerald-300">
                                    SOLUTION EXPLANATION UNLOCKED ({pAttempts.length} attempt
                                    {pAttempts.length > 1 ? 's' : ''} logged)
                                  </span>
                                </>
                              ) : (
                                <>
                                  <Lock className="h-4 w-4 text-amber-400" />
                                  <span className="text-amber-300">
                                    SOLUTION LOCKED — LOG AT LEAST 1 ATTEMPT TO UNLOCK
                                  </span>
                                </>
                              )}
                            </div>
                            {solutionUnlocked ? (
                              <div className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-200">
                                {(prob.expectedTimeComplexity || prob.expectedSpaceComplexity) && (
                                  <div className="flex flex-wrap gap-3 font-mono text-[11px] text-emerald-200">
                                    {prob.expectedTimeComplexity && (
                                      <span>Target Time: {prob.expectedTimeComplexity}</span>
                                    )}
                                    {prob.expectedSpaceComplexity && (
                                      <span>Target Space: {prob.expectedSpaceComplexity}</span>
                                    )}
                                  </div>
                                )}
                                <p>{prob.solutionExplanation}</p>
                              </div>
                            ) : (
                              <p className="mt-1.5 text-xs text-slate-400">
                                Try solving this problem independently first (use hints above if stuck), then log your attempt to unlock the reference complexity and explanation.
                              </p>
                            )}
                          </div>

                          {/* Recent Attempts for this problem */}
                          {pAttempts.length > 0 && (
                            <div className="space-y-1.5">
                              <div className="font-mono text-[10px] uppercase text-slate-400">
                                Attempt History ({pAttempts.length})
                              </div>
                              {pAttempts.map((att) => (
                                <div
                                  key={att.id}
                                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#0d1118] px-3 py-2 text-xs"
                                >
                                  <div className="flex items-center gap-2">
                                    <span className="font-mono text-[10px] text-slate-500">
                                      #{att.attemptNumber}
                                    </span>
                                    <span
                                      className={`rounded px-1.5 py-0.5 font-mono text-[10px] uppercase font-bold ${
                                        att.status === 'passed'
                                          ? 'bg-emerald-500/20 text-emerald-300'
                                          : att.status === 'failed'
                                            ? 'bg-rose-500/20 text-rose-300'
                                            : 'bg-blue-500/20 text-blue-300'
                                      }`}
                                    >
                                      {att.status}
                                    </span>
                                    <span className="text-slate-300">{att.timeTakenMinutes}m</span>
                                    {att.userComplexityAnswer && (
                                      <span className="font-mono text-[11px] text-blue-300">
                                        {att.userComplexityAnswer}
                                      </span>
                                    )}
                                  </div>
                                  <span className="font-mono text-[10px] text-slate-500">
                                    {new Date(att.createdAt).toLocaleDateString()}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}

      {/* ==================== TAB 6: BUILD (LEVEL 1-5 PRACTICAL ASSIGNMENTS) ==================== */}
      {activeTab === 'build' && (
        <div className="space-y-4">
          <div className="arch-panel-solid flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Level 1–5 Practical Engineering Assignments
              </h2>
              <p className="text-xs text-slate-400">
                Required minimum level for this module&apos;s Hard Completion Gate:{' '}
                <strong className="text-white">Level {mod.gateRules.requireAssignmentLevelMin}+</strong>{' '}
                with verified evidence (GitHub repo, live deployment, or artifact doc) and rubric score &ge; 75%.
              </p>
            </div>
            <span className="font-mono text-xs text-emerald-300">
              Highest Passed: Level {gate?.highestPassedAssignmentLevel || 0}
            </span>
          </div>

          {assignFeedback && (
            <div className="rounded-xl border border-blue-400/40 bg-blue-500/15 px-4 py-3 text-xs text-blue-100">
              {assignFeedback}
            </div>
          )}

          {assignments.map((a) => {
            const sub = mastery.labSubmissions[a.id];
            const form = initAssignmentForm(a);
            const isOpen = activeAssignId === a.id || assignments.length <= 2;
            const maxPts = a.rubric.reduce((s, r) => s + r.maxPoints, 0) || 100;
            const earnedPts = a.rubric.reduce(
              (s, r) => s + (form.rubricScores[r.criterion] ?? 0),
              0
            );
            const livePct = Math.round((earnedPts / maxPts) * 100);

            const updateField = (patch: Partial<typeof form>) =>
              setAssignForms((prev) => ({
                ...prev,
                [a.id]: { ...form, ...patch },
              }));

            return (
              <div
                key={a.id}
                className={`arch-panel-solid rounded-2xl border p-5 space-y-4 ${
                  sub?.status === 'passed'
                    ? 'border-emerald-500/45 bg-emerald-500/[0.04]'
                    : 'border-white/10'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
                      <span className="rounded bg-violet-500/20 px-2 py-0.5 font-bold text-violet-200">
                        LEVEL {a.level}
                      </span>
                      {a.level >= mod.gateRules.requireAssignmentLevelMin && (
                        <span className="rounded bg-blue-500/15 px-2 py-0.5 text-blue-300">
                          SATISFIES GATE MINIMUM
                        </span>
                      )}
                      {sub && (
                        <span
                          className={`rounded px-2 py-0.5 font-bold uppercase ${
                            sub.status === 'passed'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-amber-500/20 text-amber-200'
                          }`}
                        >
                          {sub.status} ({sub.totalScorePct ?? 0}%)
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1.5 font-display text-lg font-bold text-white">{a.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">{a.description}</p>
                  </div>

                  {assignments.length > 2 && (
                    <button
                      type="button"
                      onClick={() => setActiveAssignId(isOpen ? null : a.id)}
                      className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-slate-300 hover:bg-white/10"
                    >
                      {isOpen ? 'Collapse' : 'Open Submission'}
                    </button>
                  )}
                </div>

                {isOpen && (
                  <div className="space-y-4 border-t border-white/[0.08] pt-4">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="rounded-xl bg-[#0d1118] p-3.5 space-y-2">
                        <div className="font-mono text-[10px] uppercase tracking-wider text-blue-300">
                          Requirements
                        </div>
                        <ul className="space-y-1 text-xs text-slate-300">
                          {a.requirements.map((req, idx) => (
                            <li key={idx}>• {req}</li>
                          ))}
                        </ul>
                        <div className="pt-2 font-mono text-[10px] uppercase tracking-wider text-amber-300">
                          Constraints
                        </div>
                        <ul className="space-y-1 text-xs text-slate-400">
                          {a.constraints.map((c, idx) => (
                            <li key={idx}>• {c}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-xl bg-[#0d1118] p-3.5 space-y-2">
                        <div className="font-mono text-[10px] uppercase tracking-wider text-emerald-300">
                          Expected Output &amp; Acceptance Criteria
                        </div>
                        <p className="text-xs text-slate-200">{a.expectedOutput}</p>
                        <ul className="space-y-1 pt-1 text-xs text-slate-300">
                          {a.acceptanceCriteria.map((ac, idx) => (
                            <li key={idx} className="flex items-start gap-1.5">
                              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                              <span>{ac}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Interactive Rubric Scoring */}
                    <div className="rounded-xl border border-white/10 bg-[#141a24] p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-200">
                          Self-Audit Rubric Grading
                        </span>
                        <span
                          className={`font-mono text-sm font-bold ${
                            livePct >= 75 ? 'text-emerald-400' : 'text-amber-300'
                          }`}
                        >
                          {earnedPts}/{maxPts} pts ({livePct}%)
                        </span>
                      </div>
                      <div className="space-y-2.5">
                        {a.rubric.map((r) => (
                          <div key={r.criterion} className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-medium text-slate-200">
                                {r.criterion}{' '}
                                <span className="text-slate-400">— {r.passingStandard}</span>
                              </span>
                              <span className="font-mono text-blue-300">
                                {form.rubricScores[r.criterion] ?? 0}/{r.maxPoints}
                              </span>
                            </div>
                            <input
                              type="range"
                              min={0}
                              max={r.maxPoints}
                              step={1}
                              value={form.rubricScores[r.criterion] ?? 0}
                              onChange={(e) =>
                                updateField({
                                  rubricScores: {
                                    ...form.rubricScores,
                                    [r.criterion]: Number(e.target.value),
                                  },
                                })
                              }
                              className="w-full accent-blue-500"
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Evidence Submission Inputs */}
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-[11px] text-slate-400">
                          GitHub Repository / PR URL
                        </label>
                        <input
                          type="url"
                          value={form.githubUrl}
                          onChange={(e) => updateField({ githubUrl: e.target.value })}
                          placeholder="https://github.com/you/fde-lab"
                          className="w-full rounded-lg border border-white/10 bg-[#0d1118] px-3 py-2 text-xs text-white placeholder:text-slate-600"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] text-slate-400">
                          Deployed Live URL (if applicable)
                        </label>
                        <input
                          type="url"
                          value={form.deployedUrl}
                          onChange={(e) => updateField({ deployedUrl: e.target.value })}
                          placeholder="https://your-service.vercel.app"
                          className="w-full rounded-lg border border-white/10 bg-[#0d1118] px-3 py-2 text-xs text-white placeholder:text-slate-600"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] text-slate-400">
                          Document / Diagram / Video Demo URL
                        </label>
                        <input
                          type="url"
                          value={form.documentUrl}
                          onChange={(e) => updateField({ documentUrl: e.target.value })}
                          placeholder="https://loom.com/... or Notion/ADR link"
                          className="w-full rounded-lg border border-white/10 bg-[#0d1118] px-3 py-2 text-xs text-white placeholder:text-slate-600"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] text-slate-400">
                          Screenshot URLs (comma-separated)
                        </label>
                        <input
                          type="text"
                          value={form.screenshotUrlsText}
                          onChange={(e) => updateField({ screenshotUrlsText: e.target.value })}
                          placeholder="https://..."
                          className="w-full rounded-lg border border-white/10 bg-[#0d1118] px-3 py-2 text-xs text-white placeholder:text-slate-600"
                        />
                      </div>
                    </div>

                    <textarea
                      rows={2}
                      value={form.notes}
                      onChange={(e) => updateField({ notes: e.target.value })}
                      placeholder="Summarize what you built, test results, latency/eval numbers, or architectural decisions..."
                      className="w-full rounded-lg border border-white/10 bg-[#0d1118] px-3 py-2 text-xs text-white placeholder:text-slate-600"
                    />

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSubmitAssignment(a, 'passed')}
                        className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500"
                      >
                        Submit Evidence &amp; Mark Passed ({livePct}%)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSubmitAssignment(a, 'draft')}
                        className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-white/10"
                      >
                        Save Draft
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ==================== TAB 7: ASSESS (INTERACTIVE QUIZ + RUBRIC LOGGER) ==================== */}
      {activeTab === 'assess' && (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Interactive Concept & Engineering Quiz */}
          <div className="arch-panel-solid space-y-4 rounded-2xl p-5 lg:col-span-7">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  Built-In Module Verification Quiz
                </h2>
                <p className="text-xs text-slate-400">
                  Passing threshold: <strong className="text-white">{mod.gateRules.minAssessmentScorePct}%</strong>{' '}
                  (scoring &lt; 70% automatically flags this module in Weak Skill Detector).
                </p>
              </div>
              {quizSubmittedScore !== null && (
                <span
                  className={`rounded-xl px-3 py-1 font-mono text-sm font-bold ${
                    quizSubmittedScore >= mod.gateRules.minAssessmentScorePct
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-rose-500/20 text-rose-300'
                  }`}
                >
                  Score: {quizSubmittedScore}%
                </span>
              )}
            </div>

            <div className="space-y-4">
              {quizQuestions.map((q, qIdx) => (
                <div key={q.id} className="rounded-xl border border-white/[0.08] bg-[#0d1118] p-4 space-y-2.5">
                  <div className="text-xs font-semibold text-white">
                    {qIdx + 1}. {q.prompt}
                  </div>
                  <div className="space-y-1.5">
                    {q.options.map((opt, optIdx) => {
                      const picked = quizAnswers[q.id] === optIdx;
                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() => setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                          className={`flex w-full items-start gap-2 rounded-lg border px-3 py-2 text-left text-xs transition ${
                            picked
                              ? 'border-blue-400 bg-blue-500/20 text-white'
                              : 'border-white/[0.07] bg-white/[0.02] text-slate-300 hover:border-white/20'
                          }`}
                        >
                          <span className="font-mono text-[10px] text-slate-400">
                            {String.fromCharCode(65 + optIdx)}.
                          </span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              disabled={Object.keys(quizAnswers).length < quizQuestions.length}
              onClick={handleGradeQuiz}
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-500 disabled:opacity-40"
            >
              Grade Verification Quiz &amp; Record Result
            </button>
          </div>

          {/* Manual External / Role-Play Assessment Logger + History */}
          <div className="space-y-5 lg:col-span-5">
            <div className="arch-panel-solid space-y-3 rounded-2xl p-5">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-300">
                Log Code Gate / Architecture / Client Sim Score
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Assessment Type</label>
                  <select
                    value={manualAssessType}
                    onChange={(e) =>
                      setManualAssessType(e.target.value as AssessmentResult['assessmentType'])
                    }
                    className="w-full rounded-lg border border-white/10 bg-[#0d1118] px-2.5 py-2 text-xs text-white"
                  >
                    <option value="code_gate">Code Gate</option>
                    <option value="architecture_review">Architecture Review</option>
                    <option value="client_simulation">Client Role-Play Sim</option>
                    <option value="mock_exam">Timed Mock Exam</option>
                    <option value="concept_quiz">Concept Quiz</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] text-slate-400">Score (0–100%)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={manualScore}
                    onChange={(e) => setManualScore(Number(e.target.value) || 0)}
                    className="w-full rounded-lg border border-white/10 bg-[#0d1118] px-2.5 py-2 text-xs text-white"
                  />
                </div>
              </div>
              <input
                type="text"
                value={manualWeakTags}
                onChange={(e) => setManualWeakTags(e.target.value)}
                placeholder="Weak tags if any (comma-separated, e.g. timeouts, rbac)"
                className="w-full rounded-lg border border-white/10 bg-[#0d1118] px-3 py-2 text-xs text-white placeholder:text-slate-600"
              />
              <textarea
                rows={2}
                value={manualFeedback}
                onChange={(e) => setManualFeedback(e.target.value)}
                placeholder="Reviewer feedback or self-audit takeaway..."
                className="w-full rounded-lg border border-white/10 bg-[#0d1118] px-3 py-2 text-xs text-white placeholder:text-slate-600"
              />
              <button
                type="button"
                onClick={handleRecordManualAssessment}
                className="w-full rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500"
              >
                Record Assessment Score
              </button>
            </div>

            <div className="arch-panel-solid space-y-2.5 rounded-2xl p-5">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-300">
                Module Assessment History ({moduleAssessments.length})
              </h3>
              {moduleAssessments.length === 0 ? (
                <p className="text-xs text-slate-500">No assessments recorded for this module yet.</p>
              ) : (
                moduleAssessments.map((res) => (
                  <div
                    key={res.id}
                    className="rounded-xl border border-white/[0.08] bg-[#0d1118] p-3 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] uppercase text-slate-300">
                        {res.assessmentType.replace('_', ' ')}
                      </span>
                      <span
                        className={`font-mono font-bold ${
                          res.passed ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {res.scorePct}% ({res.passed ? 'PASS' : 'FAIL'})
                      </span>
                    </div>
                    {res.feedbackNotes && <p className="text-slate-400">{res.feedbackNotes}</p>}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 8: NOTES & REVISION ==================== */}
      {activeTab === 'notes' && (
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="arch-panel-solid space-y-3 rounded-2xl p-5 lg:col-span-2">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  Personal Study &amp; Revision Notes (Markdown)
                </h2>
                <p className="text-xs text-slate-400">
                  Summarize key mental models, failure modes, and client talking points in your own words (minimum 20 characters required for Hard Gate).
                </p>
              </div>
              <span
                className={`font-mono text-xs ${
                  notesDraft.trim().length >= 20 ? 'text-emerald-400' : 'text-amber-300'
                }`}
              >
                {notesDraft.trim().length} chars
              </span>
            </div>

            <textarea
              rows={12}
              value={notesDraft}
              onChange={(e) => setNotesDraft(e.target.value)}
              placeholder={`## Key Takeaways for ${mod.skillName}\n- Core invariant:\n- Failure mode & mitigation:\n- Enterprise trade-off:`}
              className="w-full rounded-xl border border-white/10 bg-[#0d1118] p-4 font-mono text-xs leading-relaxed text-white placeholder:text-slate-600 focus:border-blue-400 focus:outline-none"
            />

            <div className="flex items-center justify-between">
              {notesSavedToast ? (
                <span className="flex items-center gap-1.5 font-mono text-xs text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" /> Notes saved &amp; Hard Gate updated
                </span>
              ) : (
                <span className="font-mono text-[11px] text-slate-500">
                  Persisted to SQLite / Local Vault automatically on save
                </span>
              )}
              <button
                type="button"
                onClick={handleSaveNotes}
                className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-500"
              >
                Save Revision Notes
              </button>
            </div>
          </div>

          <div className="arch-panel-solid space-y-4 rounded-2xl p-5">
            <h3 className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-slate-300">
              <Clock className="h-4 w-4 text-blue-400" /> Spaced-Repetition Schedule
            </h3>
            {revSchedule ? (
              <div className="space-y-2.5 text-xs">
                <div className="rounded-xl bg-[#0d1118] p-3 space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Status:</span>
                    <strong className="uppercase text-emerald-300">
                      {classifyRevisionStatus(revSchedule)}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Current Interval:</span>
                    <strong className="text-white">{revSchedule.intervalDays} days</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Next Due:</span>
                    <strong className="text-blue-300">
                      {new Date(revSchedule.nextDueAt).toLocaleDateString()}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Consecutive Passes:</span>
                    <strong className="text-white">{revSchedule.consecutivePasses}</strong>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('/revision')}
                  className="w-full rounded-xl bg-blue-600/20 border border-blue-400/40 px-3 py-2 text-xs font-semibold text-blue-200 hover:bg-blue-600/30"
                >
                  Open Smart Revision Centre →
                </button>
              </div>
            ) : (
              <div className="space-y-2 text-xs text-slate-400">
                <p>
                  Complete this module&apos;s Hard Completion Gate to automatically enroll it into the{' '}
                  <strong className="text-white">[1 → 3 → 7 → 14 → 30] day</strong> spaced-repetition cycle.
                </p>
                <div className="flex items-center gap-1.5 font-mono text-[10px] text-slate-500">
                  <HelpCircle className="h-3.5 w-3.5" /> Failed reviews trigger targeted remediation without resetting your progress.
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

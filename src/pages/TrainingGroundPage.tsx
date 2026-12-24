import React, { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  Code2,
  Flame,
  Hammer,
  Lock,
  ShieldAlert,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import {
  ALL_ASSIGNMENTS,
  ALL_MODULES,
  ALL_PROBLEMS,
  ALL_VIDEOS,
  ALL_DOCS,
  MODULES_BY_ID,
} from '@/data/seeds/seedLoader';
import { WINGS, WINGS_BY_ID } from '@/data/wings';
import { useCareerStore } from '@/store/useCareerStore';

interface TrainingGroundPageProps {
  onNavigate: (path: string) => void;
}

export const TrainingGroundPage: React.FC<TrainingGroundPageProps> = ({ onNavigate }) => {
  const { state, buildingBridge, detectedWeakSkills, requestFocusOnSite } = useCareerStore();
  const mastery = state.mastery;

  const stats = useMemo(() => {
    // Coding Problems stats
    const passedIds = new Set(
      mastery.problemAttempts.filter((a) => a.status === 'passed').map((a) => a.problemId)
    );
    const totalAttempts = mastery.problemAttempts.length;
    const passedAttempts = mastery.problemAttempts.filter((a) => a.status === 'passed').length;
    const passRate = totalAttempts > 0 ? Math.round((passedAttempts / totalAttempts) * 100) : 0;

    const byDiff = {
      easy: { total: 0, passed: 0 },
      medium: { total: 0, passed: 0 },
      hard: { total: 0, passed: 0 },
    };
    for (const p of ALL_PROBLEMS) {
      byDiff[p.difficulty].total++;
      if (passedIds.has(p.id)) byDiff[p.difficulty].passed++;
    }

    const attemptsByProblem = new Map<string, number>();
    for (const a of mastery.problemAttempts) {
      attemptsByProblem.set(a.problemId, (attemptsByProblem.get(a.problemId) || 0) + 1);
    }
    const repeatedProblems = Array.from(attemptsByProblem.values()).filter((c) => c >= 2).length;

    // Learning resources
    const resList = Object.values(mastery.resourceProgress);
    const videosWatched = resList.filter((r) => r.resourceType === 'video' && r.completed).length;
    const docsRead = resList.filter((r) => r.resourceType === 'doc' && r.completed).length;
    const coursesDone = resList.filter((r) => r.resourceType === 'course' && r.completed).length;
    const conceptsChecked = resList.filter((r) => r.resourceType === 'concept' && r.completed).length;
    const learningMinutes = resList.reduce((sum, r) => sum + (r.minutesSpent || 0), 0);
    const practiceMinutes = mastery.problemAttempts.reduce(
      (sum, a) => sum + (a.timeTakenMinutes || 0),
      0
    );

    // Practical Engineering
    const subs = Object.values(mastery.labSubmissions);
    const passedAssignments = subs.filter((s) => s.status === 'passed').length;
    const liveDeployments = subs.filter((s) => s.status === 'passed' && Boolean(s.deployedUrl)).length;
    const assessmentsPassed = mastery.assessmentResults.filter((a) => a.passed).length;
    const avgAssessment =
      mastery.assessmentResults.length > 0
        ? Math.round(
            mastery.assessmentResults.reduce((s, a) => s + a.scorePct, 0) /
              mastery.assessmentResults.length
          )
        : 0;
    const gatesPassed = Object.values(mastery.verificationGates).filter(
      (g) => g.status === 'passed'
    ).length;

    const gateList = Object.values(buildingBridge.moduleGates);
    const completedModules = gateList.filter((g) => g.status === 'completed').length;
    const practiceLockedModules = gateList.filter((g) => g.status === 'practice_locked').length;

    return {
      totalProblems: ALL_PROBLEMS.length,
      solvedProblems: passedIds.size,
      remainingProblems: Math.max(0, ALL_PROBLEMS.length - passedIds.size),
      byDiff,
      totalAttempts,
      passRate,
      repeatedProblems,
      videosWatched,
      docsRead,
      coursesDone,
      conceptsChecked,
      totalStudyHours: Math.round(((learningMinutes + practiceMinutes) / 60) * 10) / 10,
      passedAssignments,
      liveDeployments,
      assessmentsPassed,
      avgAssessment,
      gatesPassed,
      completedModules,
      practiceLockedModules,
    };
  }, [mastery, buildingBridge]);

  const majorTracks = useMemo(
    () => ALL_MODULES.filter((m) => m.category === 'coding_major'),
    []
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-5 sm:p-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-widest text-amber-400">
            PRACTICE TELEMETRY &amp; WEAK-SKILL DIAGNOSTICS
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-white">
            THE ENGINEERING TRAINING GROUND
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-slate-400">
            Real engineering mastery telemetry tracking coding drills, practical builds, weak skills, and the deterministic 3-tier bridge constructing your 3D FDE Headquarters.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onNavigate('/learn')}
            className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
          >
            Browse 371 Skill Studios →
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/revision')}
            className="rounded-xl border border-white/15 bg-[#141922] px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
          >
            Smart Revision Centre
          </button>
        </div>
      </div>

      {/* 3 Core Dashboard Pillars: Coding | Learning | Practical Engineering */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* 1. Coding Progress */}
        <section className="arch-panel-solid space-y-4 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-blue-300">
              <Code2 className="h-4 w-4" /> Coding Progress
            </h2>
            <span className="font-mono text-xs text-slate-400">
              {stats.solvedProblems}/{stats.totalProblems} solved
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-[#0d1118] p-2.5">
              <div className="font-mono text-[10px] text-emerald-400">EASY</div>
              <div className="mt-0.5 font-mono text-sm font-bold text-white">
                {stats.byDiff.easy.passed}/{stats.byDiff.easy.total}
              </div>
            </div>
            <div className="rounded-xl bg-[#0d1118] p-2.5">
              <div className="font-mono text-[10px] text-amber-400">MEDIUM</div>
              <div className="mt-0.5 font-mono text-sm font-bold text-white">
                {stats.byDiff.medium.passed}/{stats.byDiff.medium.total}
              </div>
            </div>
            <div className="rounded-xl bg-[#0d1118] p-2.5">
              <div className="font-mono text-[10px] text-rose-400">HARD</div>
              <div className="mt-0.5 font-mono text-sm font-bold text-white">
                {stats.byDiff.hard.passed}/{stats.byDiff.hard.total}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 border-t border-white/[0.07] pt-3 font-mono text-[11px]">
            <div>
              <div className="text-slate-500">REMAINING</div>
              <div className="font-bold text-white">{stats.remainingProblems}</div>
            </div>
            <div>
              <div className="text-slate-500">PASS RATE</div>
              <div className="font-bold text-emerald-300">{stats.passRate}%</div>
            </div>
            <div>
              <div className="text-slate-500">REPEATED</div>
              <div className="font-bold text-amber-300">{stats.repeatedProblems}</div>
            </div>
          </div>
        </section>

        {/* 2. Learning Progress */}
        <section className="arch-panel-solid space-y-4 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-violet-300">
              <BookOpen className="h-4 w-4" /> Learning Progress
            </h2>
            <span className="font-mono text-xs text-slate-400">{stats.totalStudyHours}h logged</span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-xl bg-[#0d1118] p-3">
              <div className="font-mono text-[10px] text-slate-400">VIDEOS WATCHED</div>
              <div className="mt-0.5 font-display text-lg font-bold text-white">
                {stats.videosWatched}
                <span className="text-xs font-normal text-slate-500">/{ALL_VIDEOS.length}</span>
              </div>
            </div>
            <div className="rounded-xl bg-[#0d1118] p-3">
              <div className="font-mono text-[10px] text-slate-400">DOCS READ</div>
              <div className="mt-0.5 font-display text-lg font-bold text-white">
                {stats.docsRead}
                <span className="text-xs font-normal text-slate-500">/{ALL_DOCS.length}</span>
              </div>
            </div>
            <div className="rounded-xl bg-[#0d1118] p-3">
              <div className="font-mono text-[10px] text-slate-400">CONCEPTS CHECKED</div>
              <div className="mt-0.5 font-display text-lg font-bold text-blue-300">
                {stats.conceptsChecked}
              </div>
            </div>
            <div className="rounded-xl bg-[#0d1118] p-3">
              <div className="font-mono text-[10px] text-slate-400">PRACTICE LOCKED</div>
              <div className="mt-0.5 flex items-center gap-1 font-display text-lg font-bold text-amber-300">
                <Lock className="h-4 w-4" /> {stats.practiceLockedModules}
              </div>
            </div>
          </div>
        </section>

        {/* 3. Practical Engineering */}
        <section className="arch-panel-solid space-y-4 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-emerald-300">
              <Hammer className="h-4 w-4" /> Practical Engineering
            </h2>
            <span className="font-mono text-xs text-emerald-300">
              {stats.completedModules}/371 mastered
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-xl bg-[#0d1118] p-3">
              <div className="font-mono text-[10px] text-slate-400">LABS PASSED</div>
              <div className="mt-0.5 font-display text-lg font-bold text-white">
                {stats.passedAssignments}
                <span className="text-xs font-normal text-slate-500">/{ALL_ASSIGNMENTS.length}</span>
              </div>
            </div>
            <div className="rounded-xl bg-[#0d1118] p-3">
              <div className="font-mono text-[10px] text-slate-400">DEPLOYED PROOFS</div>
              <div className="mt-0.5 font-display text-lg font-bold text-emerald-300">
                {stats.liveDeployments}
              </div>
            </div>
            <div className="rounded-xl bg-[#0d1118] p-3">
              <div className="font-mono text-[10px] text-slate-400">ASSESSMENTS PASSED</div>
              <div className="mt-0.5 font-display text-lg font-bold text-white">
                {stats.assessmentsPassed}{' '}
                <span className="text-[11px] font-mono text-slate-400">
                  (avg {stats.avgAssessment}%)
                </span>
              </div>
            </div>
            <div className="rounded-xl bg-[#0d1118] p-3">
              <div className="font-mono text-[10px] text-slate-400">SELF-RATING GATES</div>
              <div className="mt-0.5 font-display text-lg font-bold text-violet-300">
                {stats.gatesPassed}/4
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* 5 Major 20-Problem Coding Tracks */}
      <section className="arch-panel-solid space-y-4 rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
              <Flame className="h-5 w-5 text-amber-400" /> 5 Major Coding Practice Tracks (20 Problems Each · 8E / 8M / 4H)
            </h2>
            <p className="text-xs text-slate-400">
              High-leverage FDE coding pillars with curated external &amp; original problems, live timers, hints, and locked reference explanations.
            </p>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-5">
          {majorTracks.map((mod) => {
            const gate = buildingBridge.moduleGates[mod.id];
            const pct = gate
              ? Math.round((gate.problemsPassed / Math.max(1, gate.problemsRequired)) * 100)
              : 0;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => onNavigate(`/learn/${mod.id}`)}
                className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#0d1118] p-4 text-left transition hover:border-blue-400/50 hover:bg-[#141c2b]"
              >
                <div>
                  <span className="rounded bg-blue-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-blue-300">
                    {mod.id}
                  </span>
                  <div className="mt-2 font-display text-sm font-bold text-white">
                    {mod.skillName}
                  </div>
                </div>
                <div className="mt-3 space-y-1.5">
                  <div className="flex justify-between font-mono text-[10px] text-slate-400">
                    <span>
                      {gate?.problemsPassed || 0}/{gate?.problemsRequired || 20} solved
                    </span>
                    <span className="text-blue-300">{pct}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-blue-500 transition-all"
                      style={{ width: `${Math.max(2, pct)}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Weak Skills Auto-Detector + 3-Tier Building Construction Bridge */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Weak Skills Needing Improvement */}
        <section className="arch-panel-solid space-y-4 rounded-2xl p-5 lg:col-span-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
              <ShieldAlert className="h-5 w-5 text-rose-400" /> Skills Needing Improvement (
              {detectedWeakSkills.length})
            </h2>
            <span className="font-mono text-[10px] uppercase text-slate-400">AUTO-DETECTED</span>
          </div>

          {detectedWeakSkills.length === 0 ? (
            <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] p-4 text-xs text-emerald-200 space-y-1">
              <div className="flex items-center gap-1.5 font-semibold">
                <CheckCircle2 className="h-4 w-4" /> Zero active weak-skill flags
              </div>
              <p className="text-slate-300">
                Flags appear automatically if you log 3+ failed attempts on a problem, average &gt; 1.75× target solve time, score &lt; 70% on an assessment, miss L3+ evidence after 14 days, or fail a spaced revision review.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {detectedWeakSkills.map((wk) => {
                const mod = MODULES_BY_ID[wk.moduleId];
                return (
                  <div
                    key={wk.id}
                    className="rounded-xl border border-rose-500/35 bg-rose-500/[0.07] p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-rose-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-rose-200">
                          {wk.moduleId}
                        </span>
                        <span className="text-xs font-bold text-white">
                          {mod?.skillName || wk.moduleId}
                        </span>
                      </div>
                      <span className="rounded bg-black/40 px-2 py-0.5 font-mono text-[9px] uppercase text-amber-300">
                        {wk.triggerReason.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-200">{wk.recommendedAction}</p>
                    <button
                      type="button"
                      onClick={() => onNavigate(`/learn/${wk.moduleId}`)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-300 hover:underline"
                    >
                      Remediate in Mastery Studio <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* 3-Tier Building Construction Bridge */}
        <section className="arch-panel-solid space-y-4 rounded-2xl p-5 lg:col-span-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
              <Building2 className="h-5 w-5 text-amber-400" /> 3-Tier Headquarters Construction Bridge
            </h2>
            <button
              type="button"
              onClick={() => {
                requestFocusOnSite('core');
                onNavigate('/');
              }}
              className="text-xs font-semibold text-amber-300 hover:underline"
            >
              Inspect 3D Site →
            </button>
          </div>

          <div className="space-y-3">
            {[
              {
                label: 'Tier 1: Learning Progress → Foundation & Site Work',
                pct: buildingBridge.learningProgressPct,
                bar: 'from-blue-500 to-cyan-400',
              },
              {
                label: 'Tier 2: Practice Progress → Structural Wings & Systems',
                pct: buildingBridge.practiceProgressPct,
                bar: 'from-amber-500 to-orange-400',
              },
              {
                label: 'Tier 3: Engineering Mastery → Finished Rooms & Equipment',
                pct: buildingBridge.engineeringMasteryPct,
                bar: 'from-emerald-500 to-teal-400',
              },
            ].map((tier) => (
              <div key={tier.label} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300">{tier.label}</span>
                  <span className="font-mono font-bold text-white">{tier.pct}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${tier.bar} transition-all duration-500`}
                    style={{ width: `${Math.max(2, tier.pct)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Per-Wing Mini Breakdown */}
          <div className="grid grid-cols-2 gap-2 pt-1 sm:grid-cols-3">
            {WINGS.map((w) => {
              const bw = buildingBridge.byWing[w.id];
              return (
                <div key={w.id} className="rounded-xl bg-[#0d1118] p-2.5 text-[11px]">
                  <div className="truncate font-semibold" style={{ color: w.accentHex }}>
                    {w.shortName}
                  </div>
                  <div className="mt-1 font-mono text-[10px] text-slate-400">
                    {bw.completedModules}/{bw.totalModules} done · L{bw.learningPct}% P{bw.practicePct}%
                  </div>
                </div>
              );
            })}
          </div>

          {/* UnlockedBy Audit Log */}
          <div className="border-t border-white/[0.07] pt-3">
            <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-400">
              <TrendingUp className="h-3.5 w-3.5 text-emerald-400" /> Deterministic Unlock Audit Log (
              {buildingBridge.unlockedBy.length})
            </div>
            {buildingBridge.unlockedBy.length === 0 ? (
              <p className="mt-1.5 text-xs text-slate-500">
                Site starts cleanly at Stage 0. Complete concepts, coding drills, labs, or assessments to log verified construction unlocks here.
              </p>
            ) : (
              <div className="mt-2 max-h-40 space-y-1.5 overflow-y-auto pr-1">
                {buildingBridge.unlockedBy.slice(0, 12).map((ev, idx) => (
                  <div
                    key={`${ev.entityId}-${idx}`}
                    className="flex items-center justify-between gap-2 rounded-lg bg-[#0d1118] px-2.5 py-1.5 text-[11px]"
                  >
                    <span className="flex items-center gap-1.5 text-slate-200 truncate">
                      <Sparkles className="h-3 w-3 shrink-0 text-amber-400" />
                      <span className="truncate">{ev.label}</span>
                    </span>
                    <span className="shrink-0 font-mono text-[9px] uppercase text-blue-300">
                      {ev.wingId === 'core' ? 'CORE' : WINGS_BY_ID[ev.wingId].shortName}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Warning Footer Note */}
      <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#10151e] px-4 py-3 text-xs text-slate-400">
        <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
        <span>
          Hard Completion Rule Active: Watching videos advances Tier 1 Foundation only. Full skill completion and Finished Rooms require passing coding problems, practical assignments with evidence, assessments, and personal revision notes.
        </span>
      </div>
    </div>
  );
};

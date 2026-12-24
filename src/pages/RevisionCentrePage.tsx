import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Clock,
  RefreshCw,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { ALL_MODULES, MODULES_BY_ID } from '@/data/seeds/seedLoader';
import { REVISION_INTERVALS, classifyRevisionStatus } from '@/engines/revisionEngine';
import { useCareerStore } from '@/store/useCareerStore';

interface RevisionCentrePageProps {
  onNavigate: (path: string) => void;
}

type RevTab = 'due' | 'overdue' | 'upcoming' | 'weak' | 'mastered';

export const RevisionCentrePage: React.FC<RevisionCentrePageProps> = ({ onNavigate }) => {
  const { state, detectedWeakSkills, completeRevisionReview } = useCareerStore();
  const [activeTab, setActiveTab] = useState<RevTab>('due');
  const [scores, setScores] = useState<Record<string, number>>({});
  const [failedConcepts, setFailedConcepts] = useState<Record<string, string>>({});
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);
  const [enrollModuleId, setEnrollModuleId] = useState<string>('SDE-A01');

  const schedules = useMemo(() => {
    const list = Object.values(state.mastery.revisionSchedules).map((s) => ({
      ...s,
      liveStatus: classifyRevisionStatus(s),
    }));
    return {
      due: list.filter((s) => s.liveStatus === 'due'),
      overdue: list.filter((s) => s.liveStatus === 'overdue'),
      upcoming: list.filter((s) => s.liveStatus === 'scheduled'),
      mastered: list.filter((s) => s.liveStatus === 'mastered'),
      all: list,
    };
  }, [state.mastery.revisionSchedules]);

  const handleReview = async (moduleId: string) => {
    const score = scores[moduleId] ?? 85;
    const missed = failedConcepts[moduleId] || '';
    const res = await completeRevisionReview(moduleId, score, missed);
    if (res.passed) {
      setFeedbackBanner(
        res.status === 'mastered'
          ? `${moduleId} passed (${score}%) and graduated to MASTERED!`
          : `${moduleId} passed (${score}%) — next review scheduled in ${res.nextIntervalDays} days.`
      );
    } else {
      setFeedbackBanner(
        `${moduleId} scored ${score}% (< 80%). Interval stepped back to ${res.nextIntervalDays}d, flagged in Weak Skills, and a targeted revision task was added to your weekly plan (no course reset).`
      );
    }
  };

  const activeList =
    activeTab === 'due'
      ? schedules.due
      : activeTab === 'overdue'
        ? schedules.overdue
        : activeTab === 'upcoming'
          ? schedules.upcoming
          : activeTab === 'mastered'
            ? schedules.mastered
            : [];

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-5 sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-widest text-blue-400">
            SPACED REPETITION ENGINE // INTERVALS: {REVISION_INTERVALS.join(' → ')} DAYS
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-white">
            Smart Revision Centre
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-slate-400">
            Modules completing the Hard Gate auto-enroll into spaced recall reviews. Scoring &ge; 80% advances intervals (`1d → 3d → 7d → 14d → 30d → Mastered`); scoring &lt; 80% steps back cleanly and injects a targeted drill without resetting your course.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={enrollModuleId}
            onChange={(e) => setEnrollModuleId(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#141922] px-3 py-2 text-xs text-slate-200"
          >
            {ALL_MODULES.slice(0, 60).map((m) => (
              <option key={m.id} value={m.id}>
                {m.id} — {m.skillName}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => handleReview(enrollModuleId)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Enroll / Log Review
          </button>
        </div>
      </div>

      {feedbackBanner && (
        <div className="rounded-xl border border-blue-400/40 bg-blue-500/15 px-4 py-3 text-xs text-blue-100">
          {feedbackBanner}
        </div>
      )}

      {/* 5 Grouped Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'due', label: `Due Today (${schedules.due.length})`, icon: Clock },
          { id: 'overdue', label: `Overdue (${schedules.overdue.length})`, icon: AlertTriangle },
          { id: 'upcoming', label: `Upcoming (${schedules.upcoming.length})`, icon: CalendarClock },
          { id: 'weak', label: `Weak Topics (${detectedWeakSkills.length})`, icon: ShieldAlert },
          { id: 'mastered', label: `Mastered (${schedules.mastered.length})`, icon: Sparkles },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id as RevTab)}
              className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                activeTab === t.id
                  ? 'bg-blue-600 text-white'
                  : 'border border-white/10 bg-[#141922] text-slate-300 hover:bg-white/10'
              }`}
            >
              <Icon className="h-3.5 w-3.5" /> {t.label}
            </button>
          );
        })}
      </div>

      {/* Weak Topics View */}
      {activeTab === 'weak' ? (
        <div className="space-y-3">
          {detectedWeakSkills.length === 0 ? (
            <div className="arch-panel-solid rounded-2xl p-8 text-center text-sm text-slate-400">
              No weak topics flagged right now. Keep logging practice attempts, assessments, and spaced reviews!
            </div>
          ) : (
            detectedWeakSkills.map((wk) => {
              const mod = MODULES_BY_ID[wk.moduleId];
              return (
                <div
                  key={wk.id}
                  className="arch-panel-solid flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-rose-500/35 bg-rose-500/[0.05] p-5"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 font-mono text-[10px]">
                      <span className="rounded bg-rose-500/20 px-2 py-0.5 font-bold text-rose-200">
                        {wk.moduleId}
                      </span>
                      <span className="uppercase text-amber-300">
                        {wk.triggerReason.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <h3 className="font-display text-base font-bold text-white">
                      {mod?.skillName || wk.moduleId}
                    </h3>
                    <p className="text-xs text-slate-300">{wk.recommendedAction}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate(`/learn/${wk.moduleId}`)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
                  >
                    Open Studio <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      ) : activeList.length === 0 ? (
        <div className="arch-panel-solid rounded-2xl p-8 text-center space-y-2">
          <CheckCircle2 className="mx-auto h-8 w-8 text-slate-500" />
          <div className="font-display text-lg font-bold text-white">
            No modules in &ldquo;{activeTab}&rdquo; yet
          </div>
          <p className="mx-auto max-w-xl text-xs text-slate-400">
            Complete a module&apos;s Hard Gate inside the 8-Tab Mastery Studio (or use the quick Enroll control above) to start its spaced-repetition timeline.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {activeList.map((sched) => {
            const mod = MODULES_BY_ID[sched.moduleId];
            const scoreVal = scores[sched.moduleId] ?? 85;
            return (
              <div
                key={sched.id}
                className="arch-panel-solid flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 p-5"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
                    <span className="rounded bg-blue-500/15 px-2 py-0.5 font-bold text-blue-300">
                      {sched.moduleId}
                    </span>
                    <span className="rounded bg-white/5 px-2 py-0.5 text-slate-300">
                      Step {sched.intervalStep + 1}/5 ({sched.intervalDays}d interval)
                    </span>
                    <span className="text-slate-400">
                      Next Due: {new Date(sched.nextDueAt).toLocaleDateString()}
                    </span>
                    <span className="text-emerald-300">
                      Passes: {sched.consecutivePasses}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-bold text-white">
                    {mod?.skillName || sched.moduleId}
                  </h3>
                  <button
                    type="button"
                    onClick={() => onNavigate(`/learn/${sched.moduleId}`)}
                    className="inline-flex items-center gap-1 text-xs text-blue-400 hover:underline"
                  >
                    Review Notes &amp; Concepts in Studio <ArrowRight className="h-3 w-3" />
                  </button>
                </div>

                {sched.liveStatus !== 'mastered' && (
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0d1118] px-3 py-1.5">
                      <span className="font-mono text-[10px] text-slate-400">Score %:</span>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={scoreVal}
                        onChange={(e) =>
                          setScores((prev) => ({
                            ...prev,
                            [sched.moduleId]: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                          }))
                        }
                        className="w-14 bg-transparent text-right font-mono text-xs text-white focus:outline-none"
                      />
                    </div>
                    {scoreVal < 80 && (
                      <input
                        type="text"
                        value={failedConcepts[sched.moduleId] || ''}
                        onChange={(e) =>
                          setFailedConcepts((prev) => ({
                            ...prev,
                            [sched.moduleId]: e.target.value,
                          }))
                        }
                        placeholder="Sub-concept missed..."
                        className="rounded-xl border border-rose-500/40 bg-[#0d1118] px-3 py-1.5 text-xs text-white placeholder:text-slate-500"
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => handleReview(sched.moduleId)}
                      className={`rounded-xl px-4 py-2 text-xs font-semibold text-white ${
                        scoreVal >= 80
                          ? 'bg-emerald-600 hover:bg-emerald-500'
                          : 'bg-amber-600 hover:bg-amber-500'
                      }`}
                    >
                      Record Review
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  CheckSquare,
  Clock,
  RefreshCw,
  Sliders,
  Square,
} from 'lucide-react';
import { WEEKLY_PLAN } from '@/data/readinessAndPlan';
import { WINGS_BY_ID } from '@/data/wings';
import { checkWeekCompletion } from '@/engines/weeklyScheduler';
import { useCareerStore } from '@/store/useCareerStore';

function addDays(dateStr: string, days: number): Date {
  const base = new Date(`${dateStr}T00:00:00`);
  const d = new Date(base.getTime() + days * 86400000);
  return d;
}

function fmtShortDate(d: Date): string {
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export const ExecutionPlanPage: React.FC = () => {
  const {
    state,
    updateWeek,
    updateSettings,
    toggleWeeklyTask,
    rescheduleBehindWeeklyTasks,
    ensureDefaultWeeklyTasks,
  } = useCareerStore();
  const [phaseFilter, setPhaseFilter] = useState<string>('ALL');
  const [currentWeek, setCurrentWeek] = useState<number>(2);
  const [blockedMsg, setBlockedMsg] = useState<string | null>(null);
  const [rolloverMsg, setRolloverMsg] = useState<string | null>(null);

  useEffect(() => {
    if (state.mastery.weeklyTasks.length === 0) {
      ensureDefaultWeeklyTasks();
    }
  }, [state.mastery.weeklyTasks.length, ensureDefaultWeeklyTasks]);

  const weeklyHours = state.settings.weeklyStudyHours || 20;
  const startDate = state.settings.planStartDate || new Date().toISOString().slice(0, 10);
  const weeklyTasks = state.mastery.weeklyTasks;

  const handleToggleWeekComplete = async (weekNum: number, currentlyDone: boolean) => {
    setBlockedMsg(null);
    if (!currentlyDone) {
      const check = checkWeekCompletion(weeklyTasks, weekNum);
      if (!check.allowed) {
        setBlockedMsg(
          `Cannot mark Week ${weekNum} complete yet — ${check.unfinishedMandatory.length} mandatory task(s) remain unfinished (e.g., "${check.unfinishedMandatory[0].title}").`
        );
        return;
      }
    }
    await updateWeek(weekNum, { completed: !currentlyDone });
  };

  const handleRescheduleBehind = async () => {
    setBlockedMsg(null);
    const moved = await rescheduleBehindWeeklyTasks(currentWeek);
    setRolloverMsg(
      moved > 0
        ? `Rolled forward ${moved} incomplete mandatory task(s) from Weeks 1–${currentWeek - 1} into Week ${currentWeek}+ respecting your ${weeklyHours} hrs/week budget (zero tasks deleted).`
        : `No unfinished mandatory tasks behind Week ${currentWeek}.`
    );
  };

  const phases = useMemo(
    () => ['ALL', ...Array.from(new Set(WEEKLY_PLAN.map((w) => w.phase)))],
    []
  );

  // Dynamically project start & end calendar dates for every week based on user's chosen weeklyStudyHours!
  const adaptiveSchedule = useMemo(() => {
    let cumulativeDays = 0;
    return WEEKLY_PLAN.map((wk) => {
      const weeksNeeded = wk.estimatedHours / Math.max(4, weeklyHours);
      const durationDays = Math.max(2, Math.round(weeksNeeded * 7));
      const projStart = addDays(startDate, cumulativeDays);
      cumulativeDays += durationDays;
      const projEnd = addDays(startDate, cumulativeDays - 1);
      return {
        ...wk,
        projStart,
        projEnd,
        durationDays,
      };
    });
  }, [weeklyHours, startDate]);

  const completedWeeks = WEEKLY_PLAN.filter((w) => state.weeklyPlan[w.week]?.completed).length;
  const totalActualHours = Object.values(state.weeklyPlan).reduce(
    (sum, w) => sum + (w.actualHours || 0),
    0
  );
  const projectedFinish = adaptiveSchedule[adaptiveSchedule.length - 1]?.projEnd;

  const visibleWeeks = adaptiveSchedule.filter(
    (w) => phaseFilter === 'ALL' || w.phase === phaseFilter
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-5 sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-widest text-blue-400">
            ADAPTIVE 12-MONTH EXECUTION PLAN // TAB 21 (52 WEEKS)
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-white">52-Week Career Execution Plan</h1>
          <p className="mt-1 max-w-3xl text-sm text-slate-400">
            Flexible pace-adaptive roadmap anchored to the PDF&apos;s phase gates. Adjust your available weekly study hours below to recalculate projected milestone and headquarters completion dates dynamically — no rigid schedules or punitive streaks.
          </p>
        </div>

        <div className="arch-panel-solid rounded-xl px-4 py-2.5 text-right">
          <div className="font-mono text-[10px] text-slate-400">PROJECTED COMPLETION</div>
          <div className="font-display text-lg font-bold text-blue-300">
            {projectedFinish ? fmtShortDate(projectedFinish) : '—'}
          </div>
          <div className="font-mono text-[10px] text-slate-400">
            {completedWeeks}/52 weeks · {totalActualHours}h logged
          </div>
        </div>
      </div>

      {/* Adaptive Pacing Controls */}
      <section className="arch-panel-solid grid gap-5 rounded-2xl p-5 md:grid-cols-3">
        <div className="md:col-span-2 space-y-2">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-slate-300">
              <Sliders className="h-3.5 w-3.5 text-blue-400" /> Available Weekly Study Hours
            </span>
            <span className="font-mono text-sm font-bold text-white">
              {weeklyHours} hrs/week ({(weeklyHours / 7).toFixed(1)} hrs/day)
            </span>
          </div>
          <input
            type="range"
            min={5}
            max={45}
            step={1}
            value={weeklyHours}
            onChange={(e) => updateSettings({ weeklyStudyHours: Number(e.target.value) })}
            className="w-full accent-blue-500"
          />
          <div className="flex justify-between font-mono text-[10px] text-slate-500">
            <span>5 hrs/wk (Steady Part-Time)</span>
            <span>20 hrs/wk (PDF Default — 12 mo)</span>
            <span>45 hrs/wk (Full-Time Immersion)</span>
          </div>
        </div>

        <div className="space-y-2">
          <label className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-slate-400">
            <Calendar className="h-3.5 w-3.5" /> Start Date &amp; Rollover
          </label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => updateSettings({ planStartDate: e.target.value })}
            className="w-full rounded-xl border border-white/10 bg-[#0d1118] px-3 py-2 text-xs text-white focus:border-blue-400 focus:outline-none"
          />
          <div className="flex items-center gap-2">
            <select
              value={currentWeek}
              onChange={(e) => setCurrentWeek(Number(e.target.value))}
              className="rounded-lg border border-white/10 bg-[#0d1118] px-2 py-1.5 font-mono text-[11px] text-slate-200"
              aria-label="Current active week"
            >
              {Array.from({ length: 51 }, (_, i) => i + 2).map((w) => (
                <option key={w} value={w}>
                  Current: Wk {w}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleRescheduleBehind}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-amber-200 transition hover:bg-amber-500/25"
            >
              <RefreshCw className="h-3 w-3" /> Reschedule Behind Tasks
            </button>
          </div>
          <div className="font-mono text-[10px] text-slate-400">
            Budget: 1,040 structured hrs ({Math.ceil(1040 / weeklyHours)} calendar weeks)
          </div>
        </div>
      </section>

      {blockedMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-500/50 bg-amber-500/15 px-4 py-3 text-xs text-amber-100">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
          <span>{blockedMsg}</span>
        </div>
      )}

      {rolloverMsg && (
        <div className="rounded-xl border border-blue-400/40 bg-blue-500/15 px-4 py-3 text-xs text-blue-100">
          {rolloverMsg}
        </div>
      )}

      {/* Phase Filter */}
      <div className="flex flex-wrap gap-1.5">
        {phases.map((ph) => (
          <button
            key={ph}
            type="button"
            onClick={() => setPhaseFilter(ph)}
            className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
              phaseFilter === ph
                ? 'bg-blue-600 text-white'
                : 'border border-white/10 bg-[#141922] text-slate-300 hover:bg-white/[0.08]'
            }`}
          >
            {ph}
          </button>
        ))}
      </div>

      {/* Weekly Roadmap Cards */}
      <div className="space-y-3">
        {visibleWeeks.map((wk) => {
          const prog = state.weeklyPlan[wk.week];
          const done = Boolean(prog?.completed);
          const wing = WINGS_BY_ID[wk.primaryWing];
          const wkTasks = weeklyTasks.filter((t) => t.weekNumber === wk.week);
          const check = checkWeekCompletion(weeklyTasks, wk.week);

          return (
            <div
              key={wk.week}
              className={`arch-panel-solid rounded-2xl p-5 transition ${
                done ? 'border-emerald-500/35 bg-emerald-500/[0.04]' : 'border-white/10'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex flex-1 min-w-[280px] items-start gap-3">
                  <button
                    type="button"
                    onClick={() => handleToggleWeekComplete(wk.week, done)}
                    className="mt-0.5 text-slate-400 hover:text-emerald-400"
                    aria-label={`Toggle week ${wk.week}`}
                    title={
                      check.allowed
                        ? `Mark Week ${wk.week} complete`
                        : `${check.unfinishedMandatory.length} mandatory task(s) left before completing Week ${wk.week}`
                    }
                  >
                    {done ? (
                      <CheckSquare className="h-5 w-5 text-emerald-400" />
                    ) : (
                      <Square className="h-5 w-5" />
                    )}
                  </button>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
                      <span className="rounded bg-white/10 px-2 py-0.5 font-bold text-white">
                        WEEK {String(wk.week).padStart(2, '0')} · {wk.monthLabel}
                      </span>
                      <span
                        className="rounded px-2 py-0.5 font-semibold"
                        style={{ backgroundColor: wing.accentSoft, color: wing.accentHex }}
                      >
                        {wk.phase}
                      </span>
                      <span className="text-slate-400">
                        Projected: {fmtShortDate(wk.projStart)} – {fmtShortDate(wk.projEnd)}
                      </span>
                      <span
                        className={`rounded px-2 py-0.5 font-semibold ${
                          check.allowed
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-amber-500/15 text-amber-300'
                        }`}
                      >
                        Tasks: {check.completedCount}/{check.totalCount}
                      </span>
                    </div>

                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {wk.topics.map((t) => (
                        <span key={t} className="rounded-md bg-white/[0.04] px-2.5 py-1 text-xs text-slate-200">
                          {t}
                        </span>
                      ))}
                    </div>

                    <div className="mt-2.5 grid gap-2 text-xs sm:grid-cols-2">
                      <div className="text-slate-400">
                        <strong className="text-slate-300">Labs:</strong> {wk.practicalLabs.join(' · ')}
                      </div>
                      <div className="text-slate-400">
                        <strong className="text-slate-300">Project Milestone:</strong>{' '}
                        {wk.projectMilestones.join(' · ')}
                      </div>
                    </div>

                    <div className="mt-2 flex items-center gap-1.5 text-xs text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        <strong>Gate:</strong> {wk.deliverableGate}
                      </span>
                    </div>

                    {/* Mandatory Weekly Task Checklist (blocks week completion until done) */}
                    {wkTasks.length > 0 && (
                      <div className="mt-3 space-y-1.5 rounded-xl border border-white/[0.06] bg-[#0d1118] p-3">
                        <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                          Mandatory Weekly Tasks ({check.completedCount}/{check.totalCount})
                        </div>
                        {wkTasks.map((task) => (
                          <button
                            key={task.id}
                            type="button"
                            onClick={() => toggleWeeklyTask(task.id)}
                            className={`flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-xs transition ${
                              task.completed
                                ? 'bg-emerald-500/10 text-emerald-200 line-through opacity-80'
                                : 'bg-white/[0.02] text-slate-200 hover:bg-white/[0.06]'
                            }`}
                          >
                            <span className="flex items-center gap-2 truncate">
                              {task.completed ? (
                                <CheckSquare className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                              ) : (
                                <Square className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                              )}
                              <span className="truncate">{task.title}</span>
                            </span>
                            <span className="flex shrink-0 items-center gap-1.5 font-mono text-[10px]">
                              {task.rolledOverFromWeek && (
                                <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-amber-300">
                                  Rolled from Wk {task.rolledOverFromWeek}
                                </span>
                              )}
                              <span className="text-slate-400">{task.expectedHours}h</span>
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Actual Hours & Notes */}
                <div className="flex w-full flex-col gap-2 sm:w-56">
                  <div className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#0d1118] px-3 py-1.5">
                    <span className="flex items-center gap-1 font-mono text-[10px] text-slate-400">
                      <Clock className="h-3 w-3" /> Actual Hrs
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      step={0.5}
                      defaultValue={prog?.actualHours || 0}
                      onBlur={(e) =>
                        updateWeek(wk.week, { actualHours: Math.max(0, Number(e.target.value) || 0) })
                      }
                      className="w-16 bg-transparent text-right font-mono text-xs text-white focus:outline-none"
                    />
                  </div>
                  <input
                    type="text"
                    defaultValue={prog?.notes || ''}
                    onBlur={(e) => updateWeek(wk.week, { notes: e.target.value })}
                    placeholder="Week reflection / blockers..."
                    className="rounded-lg border border-white/10 bg-[#0d1118] px-2.5 py-1.5 text-[11px] text-white placeholder:text-slate-600 focus:border-blue-400 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

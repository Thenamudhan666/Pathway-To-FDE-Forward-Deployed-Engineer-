import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  CheckSquare,
  Clock,
  Sliders,
  Square,
} from 'lucide-react';
import { WEEKLY_PLAN } from '@/data/readinessAndPlan';
import { WINGS_BY_ID } from '@/data/wings';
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
  const { state, updateWeek, updateSettings } = useCareerStore();
  const [phaseFilter, setPhaseFilter] = useState<string>('ALL');

  const weeklyHours = state.settings.weeklyStudyHours || 20;
  const startDate = state.settings.planStartDate || new Date().toISOString().slice(0, 10);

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

        <div className="space-y-1.5">
          <label className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-slate-400">
            <Calendar className="h-3.5 w-3.5" /> Start Date
          </label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => updateSettings({ planStartDate: e.target.value })}
            className="w-full rounded-xl border border-white/10 bg-[#0d1118] px-3 py-2 text-xs text-white focus:border-blue-400 focus:outline-none"
          />
          <div className="font-mono text-[10px] text-slate-400">
            Total curriculum budget: 1,040 structured hrs ({Math.ceil(1040 / weeklyHours)} calendar weeks)
          </div>
        </div>
      </section>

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

          return (
            <div
              key={wk.week}
              className={`arch-panel-solid rounded-2xl p-5 transition ${
                done ? 'border-emerald-500/35 bg-emerald-500/[0.04]' : 'border-white/10'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => updateWeek(wk.week, { completed: !done })}
                    className="mt-0.5 text-slate-400 hover:text-emerald-400"
                    aria-label={`Toggle week ${wk.week}`}
                  >
                    {done ? (
                      <CheckSquare className="h-5 w-5 text-emerald-400" />
                    ) : (
                      <Square className="h-5 w-5" />
                    )}
                  </button>
                  <div>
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

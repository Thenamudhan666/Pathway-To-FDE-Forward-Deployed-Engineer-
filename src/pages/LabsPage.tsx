import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  CheckSquare,
  Clock,
  FlaskConical,
  Pause,
  Play,
  RotateCcw,
  Square,
} from 'lucide-react';
import { PRACTICAL_LABS } from '@/data/labsAndInterviews';
import { WINGS, WINGS_BY_ID } from '@/data/wings';
import { useCareerStore } from '@/store/useCareerStore';
import type { WingId } from '@/types/fde';

export const LabsPage: React.FC = () => {
  const { state, updateLab } = useCareerStore();
  const [wingFilter, setWingFilter] = useState<WingId | 'ALL'>('ALL');
  const [expandedId, setExpandedId] = useState<string | null>(PRACTICAL_LABS[0].id);

  // Built-in Live Lab Stopwatch
  const [timerLabId, setTimerLabId] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const handle = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(handle);
  }, [running]);

  const filtered = PRACTICAL_LABS.filter((l) => wingFilter === 'ALL' || l.wingId === wingFilter);
  const completedCount = PRACTICAL_LABS.filter((l) => state.labs[l.id]?.completed).length;

  const formatClock = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-5 sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-widest text-cyan-400">
            TIMED HANDS-ON EXECUTION // TAB 18 ({PRACTICAL_LABS.length} PRACTICAL LABS)
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-white">Practical Labs</h1>
          <p className="mt-1 text-sm text-slate-400">
            42 timed implementation drills with explicit pass checklists across all 6 competency wings. Labs feed directly into your Foundation, Structural Frame, and Infrastructure unlocks.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {timerLabId && (
            <div className="arch-panel-solid flex items-center gap-2 rounded-xl border-cyan-500/40 px-3.5 py-2">
              <span className="font-mono text-sm font-bold text-cyan-300">{formatClock(seconds)}</span>
              <button
                type="button"
                onClick={() => setRunning((r) => !r)}
                className="rounded p-1 text-slate-300 hover:bg-white/10"
                title={running ? 'Pause' : 'Resume'}
              >
                {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  setSeconds(0);
                }}
                className="rounded p-1 text-slate-400 hover:bg-white/10"
                title="Reset timer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
          <div className="arch-panel-solid rounded-xl px-4 py-2.5 text-right">
            <div className="font-mono text-[10px] text-slate-400">LABS PASSED</div>
            <div className="font-display text-2xl font-bold text-emerald-400">
              {completedCount}/{PRACTICAL_LABS.length}
            </div>
          </div>
        </div>
      </div>

      {/* Wing filter */}
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setWingFilter('ALL')}
          className={`rounded-xl px-3.5 py-2 text-xs font-semibold ${
            wingFilter === 'ALL'
              ? 'bg-blue-600 text-white'
              : 'border border-white/10 bg-[#141922] text-slate-300 hover:bg-white/[0.08]'
          }`}
        >
          All Wings ({PRACTICAL_LABS.length})
        </button>
        {WINGS.map((w) => (
          <button
            key={w.id}
            type="button"
            onClick={() => setWingFilter(w.id)}
            className={`rounded-xl px-3.5 py-2 text-xs font-medium ${
              wingFilter === w.id
                ? 'bg-white/15 text-white'
                : 'border border-white/10 bg-[#141922] text-slate-300 hover:bg-white/[0.08]'
            }`}
          >
            {w.shortName}
          </button>
        ))}
      </div>

      {/* Labs List */}
      <div className="space-y-3">
        {filtered.map((lab) => {
          const prog = state.labs[lab.id];
          const checked = prog?.checkedItems || [];
          const completed = Boolean(prog?.completed);
          const wing = WINGS_BY_ID[lab.wingId];
          const isOpen = expandedId === lab.id;

          return (
            <div
              key={lab.id}
              className={`arch-panel-solid rounded-2xl transition ${
                completed ? 'border-emerald-500/35' : 'border-white/10'
              }`}
            >
              <button
                type="button"
                onClick={() => setExpandedId(isOpen ? null : lab.id)}
                className="flex w-full flex-wrap items-center justify-between gap-3 px-5 py-4 text-left"
              >
                <div className="flex items-center gap-3">
                  {completed ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                  ) : (
                    <FlaskConical className="h-5 w-5 shrink-0 text-slate-400" />
                  )}
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="rounded px-2 py-0.5 font-mono text-[10px] font-semibold"
                        style={{ backgroundColor: wing.accentSoft, color: wing.accentHex }}
                      >
                        {wing.shortName}
                      </span>
                      <span className="font-mono text-[10px] text-slate-400">
                        {lab.difficulty} · {lab.estimatedMinutes} min · {checked.length}/{lab.acceptanceChecklist.length} checks
                      </span>
                    </div>
                    <h3 className="mt-1 font-display text-base font-bold text-white">{lab.title}</h3>
                  </div>
                </div>

                <span className="font-mono text-xs text-blue-400">{isOpen ? 'Hide ▲' : 'Open Lab ▼'}</span>
              </button>

              {isOpen && (
                <div className="space-y-4 border-t border-white/[0.07] px-5 py-4">
                  <p className="text-sm text-slate-300">{lab.description}</p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-white/10 bg-[#0e131b] p-3.5">
                      <div className="font-mono text-[10px] uppercase text-slate-400">Expected Implementation</div>
                      <p className="mt-1 text-xs text-slate-200">{lab.expectedImplementation}</p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-[#0e131b] p-3.5">
                      <div className="font-mono text-[10px] uppercase text-slate-400">Required Skills</div>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {lab.requiredSkills.map((sk) => (
                          <span key={sk} className="rounded bg-white/5 px-2 py-0.5 text-[11px] text-slate-300">
                            {sk}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Interactive Pass Checklist */}
                  <div>
                    <div className="mb-2 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                      Acceptance Checklist
                    </div>
                    <div className="space-y-1.5">
                      {lab.acceptanceChecklist.map((item, idx) => {
                        const isChecked = checked.includes(idx);
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              const next = isChecked
                                ? checked.filter((i) => i !== idx)
                                : [...checked, idx];
                              updateLab(lab.id, { checkedItems: next });
                            }}
                            className="flex w-full items-center gap-2.5 rounded-lg border border-white/5 bg-[#0e131b] px-3 py-2 text-left text-xs hover:border-white/15"
                          >
                            {isChecked ? (
                              <CheckSquare className="h-4 w-4 shrink-0 text-emerald-400" />
                            ) : (
                              <Square className="h-4 w-4 shrink-0 text-slate-500" />
                            )}
                            <span className={isChecked ? 'text-emerald-200' : 'text-slate-300'}>{item}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Evidence + Timer + Completion */}
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      type="url"
                      defaultValue={prog?.evidenceUrl || ''}
                      onBlur={(e) => updateLab(lab.id, { evidenceUrl: e.target.value })}
                      placeholder="Evidence URL (GitHub commit, Loom, test output)..."
                      className="rounded-lg border border-white/10 bg-[#0d1118] px-3 py-2 text-xs text-white placeholder:text-slate-600 focus:border-blue-400 focus:outline-none"
                    />
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setTimerLabId(lab.id);
                          setSeconds(0);
                          setRunning(true);
                        }}
                        className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs text-slate-200 hover:bg-white/10"
                      >
                        <Clock className="h-3.5 w-3.5" /> Start Lab Timer
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateLab(lab.id, {
                            completed: !completed,
                            timeSpentMinutes:
                              timerLabId === lab.id && seconds > 0
                                ? Math.max(1, Math.round(seconds / 60))
                                : prog?.timeSpentMinutes || lab.estimatedMinutes,
                          })
                        }
                        className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
                          completed
                            ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                            : 'bg-blue-600 text-white hover:bg-blue-500'
                        }`}
                      >
                        {completed ? '✓ Lab Completed (Undo)' : 'Mark Lab Passed'}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

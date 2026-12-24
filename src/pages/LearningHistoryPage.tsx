import React, { useState } from 'react';
import { Building2, Clock, History, Plus, Sparkles, Trash2 } from 'lucide-react';
import { WINGS, WINGS_BY_ID } from '@/data/wings';
import { useCareerStore } from '@/store/useCareerStore';
import type { WingId } from '@/types/fde';

export const LearningHistoryPage: React.FC = () => {
  const { state, addLearningSession, deleteLearningSession, evaluation } = useCareerStore();
  const [wingId, setWingId] = useState<WingId>('sde');
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [topic, setTopic] = useState('');
  const [reflection, setReflection] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));

  const handleLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    await addLearningSession({
      date: `${date}T12:00:00.000Z`,
      wingId,
      durationMinutes,
      topic: topic.trim(),
      reflection: reflection.trim(),
    });
    setTopic('');
    setReflection('');
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-5 sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-widest text-blue-400">
            PERSISTENT ENGINEERING LOG & CONSTRUCTION EVOLUTION
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-white">Learning History & Building Timeline</h1>
          <p className="mt-1 text-sm text-slate-400">
            Log sustainable focused engineering sessions without stressful streak penalties, and revisit every milestone in your headquarters&apos; architectural evolution.
          </p>
        </div>
        <div className="arch-panel-solid rounded-xl px-4 py-2.5 text-right">
          <div className="font-mono text-[10px] text-slate-400">TOTAL LOGGED FOCUS</div>
          <div className="font-display text-2xl font-bold text-white">
            {evaluation.totals.loggedHours} hrs
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Log New Study Session + Session History */}
        <div className="space-y-5 lg:col-span-7">
          <form onSubmit={handleLog} className="arch-panel-solid rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-slate-300">
              <Plus className="h-4 w-4 text-blue-400" /> Log Focused Engineering Session
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs text-slate-400">Competency Wing</label>
                <select
                  value={wingId}
                  onChange={(e) => setWingId(e.target.value as WingId)}
                  className="w-full rounded-xl border border-white/10 bg-[#0d1118] px-3 py-2 text-xs text-white"
                >
                  {WINGS.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.shortName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Duration (minutes)</label>
                <input
                  type="number"
                  min={5}
                  max={600}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value) || 30)}
                  className="w-full rounded-xl border border-white/10 bg-[#0d1118] px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#0d1118] px-3 py-2 text-xs text-white"
                />
              </div>
            </div>

            <input
              type="text"
              required
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="What did you build, debug, benchmark, or practice? (e.g., Postgres RLS isolation tests)"
              className="w-full rounded-xl border border-white/10 bg-[#0d1118] px-3.5 py-2.5 text-xs text-white placeholder:text-slate-600 focus:border-blue-400 focus:outline-none"
            />

            <textarea
              rows={2}
              value={reflection}
              onChange={(e) => setReflection(e.target.value)}
              placeholder="Key takeaway, bug fixed, or next concrete step..."
              className="w-full rounded-xl border border-white/10 bg-[#0d1118] px-3.5 py-2 text-xs text-white placeholder:text-slate-600 focus:border-blue-400 focus:outline-none"
            />

            <div className="flex justify-end">
              <button
                type="submit"
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
              >
                Save Study Session
              </button>
            </div>
          </form>

          {/* Logged Sessions List */}
          <div className="arch-panel-solid rounded-2xl p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display text-base font-bold text-white">
                <History className="h-4 w-4 text-slate-400" /> Recorded Learning Sessions ({state.sessions.length})
              </h2>
            </div>

            {state.sessions.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/15 p-8 text-center text-xs text-slate-400">
                No study sessions logged yet. Log your first focused Python, RAG, or system design block above.
              </div>
            ) : (
              <div className="space-y-2.5">
                {state.sessions.map((s) => {
                  const wing = WINGS_BY_ID[s.wingId];
                  return (
                    <div
                      key={s.id}
                      className="flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-[#0e131b] p-3.5"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
                          <span
                            className="rounded px-2 py-0.5 font-semibold"
                            style={{ backgroundColor: wing.accentSoft, color: wing.accentHex }}
                          >
                            {wing.shortName}
                          </span>
                          <span className="flex items-center gap-1 text-slate-400">
                            <Clock className="h-3 w-3" /> {s.durationMinutes} min
                          </span>
                          <span className="text-slate-500">
                            {new Date(s.date).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="mt-1 text-xs font-semibold text-white">{s.topic}</div>
                        {s.reflection && (
                          <p className="mt-1 text-[11px] text-slate-400">{s.reflection}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteLearningSession(s.id)}
                        className="text-slate-500 hover:text-rose-400"
                        title="Delete session"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right: Construction Evolution Timeline */}
        <div className="arch-panel-solid rounded-2xl p-5 lg:col-span-5">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-blue-400">
            <Building2 className="h-3.5 w-3.5" /> CONSTRUCTION EVOLUTION TIMELINE
          </div>
          <h2 className="mt-1 font-display text-lg font-bold text-white">
            How Your Headquarters Evolved
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Automatic chronological chronicle of every foundation poured, architectural room built, and milestone earned.
          </p>

          <div className="mt-5 space-y-4 border-l border-white/15 pl-4">
            {state.constructionEvents.map((ev) => (
              <div key={ev.id} className="relative">
                <span className="absolute -left-[21px] top-1 flex h-2.5 w-2.5 items-center justify-center rounded-full bg-blue-500 ring-4 ring-[#141922]" />
                <div className="font-mono text-[10px] text-slate-500">
                  {new Date(ev.timestamp).toLocaleString()} · {ev.type.toUpperCase()}
                </div>
                <div className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-white">
                  {ev.type === 'stage' && <Sparkles className="h-3.5 w-3.5 text-amber-300" />}
                  {ev.title}
                </div>
                <p className="mt-0.5 text-[11px] text-slate-400">{ev.description}</p>
              </div>
            ))}

            {/* Origin baseline event */}
            <div className="relative">
              <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-slate-500 ring-4 ring-[#141922]" />
              <div className="font-mono text-[10px] text-slate-500">SITE 00 // ORIGIN</div>
              <div className="mt-0.5 text-xs font-semibold text-slate-200">
                Surveyed Empty Construction Site Established
              </div>
              <p className="mt-0.5 text-[11px] text-slate-400">
                &ldquo;Every great engineer starts with a foundation.&rdquo;
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

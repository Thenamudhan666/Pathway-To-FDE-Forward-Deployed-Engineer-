import React, { useEffect, useState } from 'react';
import {
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  Play,
  RotateCcw,
  Sparkles,
  Square,
} from 'lucide-react';
import { INTERVIEW_QUESTIONS } from '@/data/labsAndInterviews';
import { useCareerStore } from '@/store/useCareerStore';
import type { InterviewQuestionDefinition, InterviewStatus } from '@/types/fde';

const INTERVIEW_STATUSES: InterviewStatus[] = [
  'Not Practiced',
  'Practicing',
  'Confident',
  'Mastered',
];

const CATEGORIES: ('ALL' | InterviewQuestionDefinition['category'])[] = [
  'ALL',
  'DSA',
  'Python',
  'Backend',
  'System Design',
  'LLD',
  'HLD',
  'LLMs',
  'RAG',
  'Agentic AI',
  'MCP',
  'MLOps',
  'Cloud Architecture',
  'Customer-Facing',
  'Behavioral',
];

export const InterviewsPage: React.FC = () => {
  const { state, updateInterview } = useCareerStore();
  const [catFilter, setCatFilter] = useState<'ALL' | InterviewQuestionDefinition['category']>('ALL');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  // Interactive Mock Interview Mode
  const [mockActive, setMockActive] = useState(false);
  const [mockQueue, setMockQueue] = useState<InterviewQuestionDefinition[]>([]);
  const [mockIdx, setMockIdx] = useState(0);
  const [mockDraft, setMockDraft] = useState('');
  const [mockReveal, setMockReveal] = useState(false);
  const [mockSecondsLeft, setMockSecondsLeft] = useState(900);

  useEffect(() => {
    if (!mockActive || mockSecondsLeft <= 0) return;
    const t = setInterval(() => setMockSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [mockActive, mockSecondsLeft]);

  const filtered = INTERVIEW_QUESTIONS.filter(
    (q) => catFilter === 'ALL' || q.category === catFilter
  );

  const masteredCount = INTERVIEW_QUESTIONS.filter((q) => {
    const st = state.interviews[q.id]?.status;
    return st === 'Confident' || st === 'Mastered';
  }).length;

  const startMockSession = () => {
    const pool = [...filtered];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const picked = pool.slice(0, Math.min(5, pool.length));
    if (picked.length === 0) return;
    setMockQueue(picked);
    setMockIdx(0);
    setMockDraft('');
    setMockReveal(false);
    setMockSecondsLeft(picked[0].timeLimitMinutes * 60);
    setMockActive(true);
  };

  const currentMock = mockQueue[mockIdx];

  const advanceMock = async (grade: InterviewStatus) => {
    if (!currentMock) return;
    const prev = state.interviews[currentMock.id];
    await updateInterview(currentMock.id, {
      status: grade,
      practiceCount: (prev?.practiceCount || 0) + 1,
      lastPracticedAt: new Date().toISOString(),
      notes: mockDraft.trim() ? mockDraft : prev?.notes || '',
    });

    if (mockIdx + 1 < mockQueue.length) {
      const nextQ = mockQueue[mockIdx + 1];
      setMockIdx(mockIdx + 1);
      setMockDraft('');
      setMockReveal(false);
      setMockSecondsLeft(nextQ.timeLimitMinutes * 60);
    } else {
      setMockActive(false);
    }
  };

  const formatTimer = (sec: number) =>
    `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-5 sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-widest text-violet-400">
            TECHNICAL & CLIENT INTERVIEW BANK // TAB 17 ({INTERVIEW_QUESTIONS.length} QUESTIONS)
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-white">Interview Preparation</h1>
          <p className="mt-1 text-sm text-slate-400">
            56 curated prompts spanning DSA, Python, Backend, System Design, LLD/HLD, LLMs, RAG, Agentic AI, MCP, MLOps, Cloud, Customer-Facing role-plays, and Behavioral STAR loops.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="arch-panel-solid rounded-xl px-4 py-2 text-right">
            <div className="font-mono text-[10px] text-slate-400">CONFIDENT / MASTERED</div>
            <div className="font-display text-xl font-bold text-emerald-400">
              {masteredCount}/{INTERVIEW_QUESTIONS.length}
            </div>
          </div>
          <button
            type="button"
            onClick={startMockSession}
            className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-xs font-semibold text-white transition hover:bg-violet-500"
          >
            <Play className="h-4 w-4" /> Launch 5-Q Mock Interview
          </button>
        </div>
      </div>

      {/* Interactive Mock Interview Arena */}
      {mockActive && currentMock && (
        <section className="arch-panel rounded-2xl border-violet-500/40 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-violet-400" />
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-violet-300">
                MOCK INTERVIEW MODE · QUESTION {mockIdx + 1} / {mockQueue.length} · {currentMock.category}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`flex items-center gap-1.5 rounded-lg border px-3 py-1 font-mono text-xs font-bold ${
                  mockSecondsLeft < 120
                    ? 'border-rose-500/50 bg-rose-500/15 text-rose-300'
                    : 'border-white/15 bg-white/5 text-white'
                }`}
              >
                <Clock className="h-3.5 w-3.5" /> {formatTimer(mockSecondsLeft)}
              </span>
              <button
                type="button"
                onClick={() => setMockSecondsLeft(currentMock.timeLimitMinutes * 60)}
                className="rounded-lg border border-white/10 p-1.5 text-slate-400 hover:text-white"
                title="Reset timer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setMockActive(false)}
                className="flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs text-rose-200 hover:bg-rose-500/20"
              >
                <Square className="h-3 w-3" /> End Mock
              </button>
            </div>
          </div>

          <h2 className="font-display text-lg font-bold text-white">{currentMock.question}</h2>

          <textarea
            rows={5}
            value={mockDraft}
            onChange={(e) => setMockDraft(e.target.value)}
            placeholder="Outline your architecture, trade-offs, edge cases, capacity math, or executive response here before revealing the rubric..."
            className="w-full rounded-xl border border-white/10 bg-[#0c1018] p-4 text-sm text-white placeholder:text-slate-600 focus:border-violet-400 focus:outline-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setMockReveal((v) => !v)}
              className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-white/10"
            >
              {mockReveal ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              {mockReveal ? 'Hide Interviewer Rubric' : 'Reveal Interviewer Rubric & Follow-Up'}
            </button>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 font-mono text-[10px] text-slate-400">SELF-GRADE & NEXT:</span>
              {(['Practicing', 'Confident', 'Mastered'] as InterviewStatus[]).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => advanceMock(g)}
                  className="flex items-center gap-1 rounded-lg bg-blue-600/80 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
                >
                  {g} <ChevronRight className="h-3 w-3" />
                </button>
              ))}
            </div>
          </div>

          {mockReveal && (
            <div className="space-y-3 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] p-4 text-xs">
              <div>
                <div className="font-mono text-[10px] uppercase text-emerald-300">Interviewer Key Signals</div>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {currentMock.keySignals.map((sig) => (
                    <span key={sig} className="rounded bg-emerald-500/15 px-2 py-0.5 text-emerald-200">
                      ✓ {sig}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase text-slate-300">Model Answer Outline</div>
                <p className="mt-1 leading-relaxed text-slate-200">{currentMock.modelAnswerOutline}</p>
              </div>
              <div className="rounded-lg bg-black/30 p-2.5 text-amber-200">
                <strong>Senior Follow-Up Probe:</strong> {currentMock.followUpPrompt}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Category Pills */}
      <div className="flex flex-wrap gap-1.5">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCatFilter(cat)}
            className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
              catFilter === cat
                ? 'bg-blue-600 text-white'
                : 'border border-white/10 bg-[#141922] text-slate-300 hover:bg-white/[0.08]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Questions Bank */}
      <div className="space-y-3">
        {filtered.map((q) => {
          const prog = state.interviews[q.id];
          const status: InterviewStatus = prog?.status || 'Not Practiced';
          const open = Boolean(revealedIds[q.id]);

          return (
            <div key={q.id} className="arch-panel-solid rounded-2xl p-5 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] text-slate-400">
                    <span className="rounded bg-violet-500/15 px-2 py-0.5 font-semibold text-violet-300">
                      {q.category}
                    </span>
                    <span>{q.difficulty}</span>
                    <span>· {q.timeLimitMinutes} min target</span>
                    {prog?.practiceCount ? <span>· Practiced {prog.practiceCount}×</span> : null}
                  </div>
                  <h3 className="font-display text-base font-bold text-white">{q.question}</h3>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={status}
                    onChange={(e) =>
                      updateInterview(q.id, {
                        status: e.target.value as InterviewStatus,
                        practiceCount: (prog?.practiceCount || 0) + 1,
                        lastPracticedAt: new Date().toISOString(),
                      })
                    }
                    className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs font-semibold focus:outline-none ${
                      status === 'Mastered'
                        ? 'border-amber-400/50 bg-amber-500/15 text-amber-200'
                        : status === 'Confident'
                          ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                          : status === 'Practicing'
                            ? 'border-blue-500/50 bg-blue-500/15 text-blue-300'
                            : 'border-white/10 bg-[#0d1118] text-slate-400'
                    }`}
                  >
                    {INTERVIEW_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => setRevealedIds((r) => ({ ...r, [q.id]: !r[q.id] }))}
                    className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-200 hover:bg-white/10"
                  >
                    {open ? 'Hide Rubric' : 'Rubric'}
                  </button>
                </div>
              </div>

              {open && (
                <div className="space-y-3 border-t border-white/[0.07] pt-3 text-xs">
                  <div className="flex flex-wrap gap-1.5">
                    {q.keySignals.map((sig) => (
                      <span key={sig} className="rounded bg-blue-500/15 px-2 py-0.5 text-blue-200">
                        ✓ {sig}
                      </span>
                    ))}
                  </div>
                  <p className="leading-relaxed text-slate-300">{q.modelAnswerOutline}</p>
                  <div className="rounded-lg bg-amber-500/10 px-3 py-2 text-amber-200">
                    <strong>Follow-Up Probe:</strong> {q.followUpPrompt}
                  </div>
                  <textarea
                    rows={2}
                    defaultValue={prog?.notes || ''}
                    onBlur={(e) => updateInterview(q.id, { notes: e.target.value })}
                    placeholder="Personal STAR notes or whiteboarding cues..."
                    className="w-full rounded-lg border border-white/10 bg-[#0d1118] px-3 py-2 text-xs text-white placeholder:text-slate-600 focus:border-blue-400 focus:outline-none"
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

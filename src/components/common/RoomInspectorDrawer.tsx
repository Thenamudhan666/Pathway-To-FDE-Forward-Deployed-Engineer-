import React from 'react';
import { ArrowRight, CheckCircle2, Lock, Sparkles, X } from 'lucide-react';
import type { InspectTarget } from '@/components/building/ArchitecturalWings';
import { WINGS_BY_ID } from '@/data/wings';
import { SKILLS_BY_WING } from '@/data/skills';
import { PROJECTS_BY_WING } from '@/data/projects';
import { ACTIVE_CERTIFICATIONS } from '@/data/certifications';
import { useCareerStore } from '@/store/useCareerStore';
import type { WingId } from '@/types/fde';

interface RoomInspectorDrawerProps {
  target: InspectTarget | null;
  onClose: () => void;
  onNavigate: (route: string) => void;
  onOpenSkill: (skillId: string) => void;
}

export const RoomInspectorDrawer: React.FC<RoomInspectorDrawerProps> = ({
  target,
  onClose,
  onNavigate,
  onOpenSkill,
}) => {
  const { evaluation, state } = useCareerStore();
  if (!target) return null;

  const isCore = target === 'core';
  const wing = !isCore ? WINGS_BY_ID[target] : null;
  const metrics = !isCore ? evaluation.wingMetrics[target] : null;
  const wingComponents = evaluation.componentList.filter((c) => c.wingId === target && c.stage > 0);
  const sampleSkills = !isCore ? SKILLS_BY_WING[target].slice(0, 6) : [];
  const wingProjects = !isCore ? PROJECTS_BY_WING[target].slice(0, 4) : [];
  const wingCerts = !isCore
    ? ACTIVE_CERTIFICATIONS.filter((c) => c.wingId === target).slice(0, 4)
    : ACTIVE_CERTIFICATIONS.filter(
        (c) => state.certifications[c.id]?.status === 'Passed' && state.certifications[c.id]?.confirmedPassed
      );

  const routeMap: Record<WingId, string> = {
    sde: '/wing/sde',
    ai: '/wing/ai',
    customer: '/wing/customer',
    mlops: '/wing/mlops',
    architecture: '/wing/architecture',
    consulting: '/wing/consulting',
  };

  return (
    <div className="arch-panel flex h-full w-full max-w-md flex-col overflow-hidden rounded-2xl shadow-2xl">
      {/* Header */}
      <div className="flex items-start justify-between border-b border-white/10 px-5 py-4">
        <div>
          <div className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: wing ? wing.accentHex : '#3B82F6' }}
            />
            <span className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
              {wing ? `${wing.code} · STAGE ${metrics?.wingStage}/7` : `CENTRAL CORE · STAGE ${evaluation.currentStage}/7`}
            </span>
          </div>
          <h3 className="mt-1 font-display text-lg font-bold text-white">
            {wing ? wing.name : 'FDE Headquarters Central Atrium'}
          </h3>
          <p className="mt-0.5 text-xs text-slate-400">
            {wing ? wing.subtitle : 'Convergence of all 6 competency wings, Achievement Gallery & Command Spire'}
          </p>
        </div>
        <button
          onClick={onClose}
          className="rounded-lg border border-white/10 p-1.5 text-slate-400 hover:bg-white/5 hover:text-white"
          aria-label="Close room inspector"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
        {/* Progress Telemetry */}
        {metrics ? (
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <div className="font-mono text-[10px] text-slate-400">MASTERY</div>
              <div className="mt-0.5 font-display text-lg font-bold text-white">
                {metrics.weightedProgress}%
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <div className="font-mono text-[10px] text-slate-400">SKILLS</div>
              <div className="mt-0.5 font-display text-lg font-bold text-white">
                {metrics.completedCount}/{metrics.totalSkills}
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <div className="font-mono text-[10px] text-slate-400">PROJECTS</div>
              <div className="mt-0.5 font-display text-lg font-bold text-white">
                {metrics.projectsCompleted}/{metrics.totalProjects}
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <div className="font-mono text-[10px] text-slate-400">BUILDING COMPLETION</div>
              <div className="mt-0.5 font-display text-lg font-bold text-white">
                {evaluation.overallBuildingPercent}%
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <div className="font-mono text-[10px] text-slate-400">READINESS GATES</div>
              <div className="mt-0.5 font-display text-lg font-bold text-white">
                {evaluation.readinessPassedCount}/{evaluation.readinessTotalCount}
              </div>
            </div>
          </div>
        )}

        {/* Architectural Rooms & Unlock Requirements */}
        <div>
          <h4 className="mb-2 font-mono text-[11px] uppercase tracking-wider text-slate-400">
            Architectural Components & Unlock Rules
          </h4>
          <div className="space-y-2.5">
            {wingComponents.map((comp) => (
              <div
                key={comp.id}
                className={`rounded-xl border p-3 ${
                  comp.unlocked
                    ? 'border-emerald-500/30 bg-emerald-500/[0.06]'
                    : 'border-white/10 bg-white/[0.02]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {comp.unlocked ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    ) : (
                      <Lock className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                    )}
                    <span className="text-xs font-semibold text-white">{comp.name}</span>
                  </div>
                  <span className="font-mono text-[10px] text-slate-400">
                    S{comp.stage} · {Math.round(comp.progress * 100)}%
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-400">{comp.description}</p>
                {!comp.prerequisitesMet && (
                  <p className="mt-1.5 font-mono text-[10px] text-amber-300">
                    Locked by prerequisite structural component(s).
                  </p>
                )}
                <div className="mt-2 space-y-1">
                  {comp.requirements.map((req, idx) => (
                    <div key={idx} className="flex items-center justify-between text-[11px]">
                      <span className={req.satisfied ? 'text-emerald-300' : 'text-slate-300'}>
                        {req.satisfied ? '✓ ' : '• '}
                        {req.label}
                      </span>
                      <span className="font-mono text-[10px] text-slate-400">
                        {req.current}/{req.target}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Core Atrium Earned Certifications OR Wing Top Skills & Projects */}
        {isCore ? (
          <div>
            <h4 className="mb-2 font-mono text-[11px] uppercase tracking-wider text-slate-400">
              Atrium Achievement Gallery (Verified Pro Certs)
            </h4>
            {wingCerts.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/15 p-4 text-center text-xs text-slate-400">
                No professional certifications confirmed yet. Pass and confirm a verified certification to illuminate its monolith in the Central Atrium.
              </div>
            ) : (
              <div className="space-y-1.5">
                {wingCerts.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between rounded-lg border border-amber-400/30 bg-amber-500/10 px-3 py-2 text-xs"
                  >
                    <span className="font-medium text-amber-200">{c.name}</span>
                    <span className="font-mono text-[10px] text-amber-300">{c.examCode}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <>
            <div>
              <h4 className="mb-2 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                Key Wing Skills (Click to Track)
              </h4>
              <div className="space-y-1.5">
                {sampleSkills.map((sk) => {
                  const p = state.skills[sk.id];
                  return (
                    <button
                      key={sk.id}
                      type="button"
                      onClick={() => onOpenSkill(sk.id)}
                      className="flex w-full items-center justify-between rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2 text-left text-xs transition hover:border-blue-400/40 hover:bg-white/[0.05]"
                    >
                      <span className="truncate font-medium text-slate-200">{sk.name}</span>
                      <span className="ml-2 shrink-0 rounded bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                        {p?.status || 'Not Started'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h4 className="mb-2 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                Associated Production Projects
              </h4>
              <div className="space-y-1.5">
                {wingProjects.map((pr) => (
                  <div
                    key={pr.id}
                    className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2 text-xs"
                  >
                    <span className="truncate text-slate-300">{pr.name}</span>
                    <span className="ml-2 shrink-0 font-mono text-[10px] text-slate-400">
                      {state.projects[pr.id]?.status || 'Not Started'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Footer CTA */}
      <div className="border-t border-white/10 p-4">
        <button
          type="button"
          onClick={() => onNavigate(wing ? routeMap[wing.id] : '/readiness')}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-500"
        >
          <Sparkles className="h-3.5 w-3.5" />
          {wing ? `Open Full ${wing.shortName} Curriculum` : 'Inspect 20-Competency Career Readiness'}
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};

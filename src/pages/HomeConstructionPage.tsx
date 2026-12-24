import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Compass,
  Eye,
  Hammer,
  Layers,
  Lock,
  Moon,
  RotateCcw,
  Sparkles,
  Sun,
  Sunrise,
  X,
} from 'lucide-react';
import { HeadquartersScene, type CameraPresetKey } from '@/components/building/HeadquartersScene';
import type { InspectTarget } from '@/components/building/ArchitecturalWings';
import { RoomInspectorDrawer } from '@/components/common/RoomInspectorDrawer';
import { CONSTRUCTION_STAGES } from '@/engine/constructionEngine';
import { WINGS, WINGS_BY_ID } from '@/data/wings';
import { useCareerStore } from '@/store/useCareerStore';

interface HomeConstructionPageProps {
  onNavigate: (path: string) => void;
  onOpenSkill: (skillId: string) => void;
}

export const HomeConstructionPage: React.FC<HomeConstructionPageProps> = ({
  onNavigate,
  onOpenSkill,
}) => {
  const {
    evaluation,
    state,
    updateSettings,
    activeConstructionWork,
    clearActiveConstructionWork,
    pendingFocusTarget,
    consumePendingFocusTarget,
    pendingFinalLook,
    consumePendingFinalLook,
  } = useCareerStore();

  const [selectedTarget, setSelectedTarget] = useState<InspectTarget | null>(null);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetKey>('aerial');
  const [interiorCutaway, setInteriorCutaway] = useState(false);
  const [previewStage, setPreviewStage] = useState<number | null>(null);
  const [showFinalGhost, setShowFinalGhost] = useState(false);

  const nextComponent = evaluation.nextLockedComponents[0] || null;
  const isFinalPreview = previewStage !== null;

  // Handle incoming "Watch Live Construction" jump from any curriculum/project/lab page
  useEffect(() => {
    if (!pendingFocusTarget) return;
    const tgt = consumePendingFocusTarget();
    if (tgt) {
      setPreviewStage(null);
      setSelectedTarget(null);
      setCameraPreset(tgt);
    }
  }, [pendingFocusTarget, consumePendingFocusTarget]);

  // Handle incoming "Final Look" jump
  useEffect(() => {
    if (!pendingFinalLook) return;
    const requested = consumePendingFinalLook();
    if (requested) {
      setSelectedTarget(null);
      setPreviewStage(7);
      setCameraPreset('finalShowcase');
    }
  }, [pendingFinalLook, consumePendingFinalLook]);

  // If user updates a skill while already on the Home page, gently focus the wing being constructed
  useEffect(() => {
    if (activeConstructionWork && previewStage === null) {
      setCameraPreset(activeConstructionWork.wingId);
    }
  }, [activeConstructionWork?.id]);

  const handleSelectTarget = (target: InspectTarget) => {
    setSelectedTarget(target);
    setCameraPreset(target);
  };

  const toggleFinalLook = () => {
    if (isFinalPreview) {
      setPreviewStage(null);
      setCameraPreset('aerial');
    } else {
      setSelectedTarget(null);
      setPreviewStage(7);
      setCameraPreset('finalShowcase');
    }
  };

  const activeWorkWingName = activeConstructionWork
    ? activeConstructionWork.wingId === 'core'
      ? 'Central Core Atrium'
      : WINGS_BY_ID[activeConstructionWork.wingId].name
    : '';

  return (
    <div className="relative h-full w-full">
      {/* Persistent Full-Bleed 3D Architectural Headquarters */}
      <HeadquartersScene
        evaluation={evaluation}
        selectedTarget={selectedTarget}
        onSelectTarget={handleSelectTarget}
        cameraPreset={cameraPreset}
        interiorCutaway={interiorCutaway}
        activeFloor="all"
        blueprintStageOverride={previewStage}
        showFinalGhost={showFinalGhost}
        activeWork={isFinalPreview ? null : activeConstructionWork}
        lightingPreset={state.settings.lightingPreset}
        graphicsQuality={state.settings.graphicsQuality}
      />

      {/* Top-Left HUD: Final Look Preview Bar OR Stage Monument Card */}
      <div className="pointer-events-none absolute left-4 top-4 z-20 sm:left-6 sm:top-5">
        {isFinalPreview ? (
          <div className="pointer-events-auto arch-panel flex max-w-[520px] flex-col gap-2 rounded-2xl border-violet-400/50 px-3.5 py-2.5 shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 shrink-0 text-violet-300" />
                <div>
                  <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-violet-300">
                    FINAL ARCHITECTURAL VISION · READ-ONLY PREVIEW
                  </div>
                  <div className="text-xs font-semibold text-white">
                    Stage {previewStage}/7 — {CONSTRUCTION_STAGES[previewStage].name}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={toggleFinalLook}
                className="flex shrink-0 items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-500"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Return to My Live Site (S{evaluation.currentStage})
              </button>
            </div>

            {/* Interactive S0-S7 Evolution Scrubber Pills */}
            <div className="flex items-center justify-between gap-1 rounded-xl bg-black/35 p-1">
              {CONSTRUCTION_STAGES.map((st) => (
                <button
                  key={st.stage}
                  type="button"
                  onClick={() => setPreviewStage(st.stage)}
                  title={`Stage ${st.stage}: ${st.name}`}
                  className={`flex-1 rounded-lg px-2 py-1 font-mono text-[10px] font-bold transition ${
                    previewStage === st.stage
                      ? 'bg-violet-600 text-white shadow-sm'
                      : 'text-slate-400 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  S{st.stage}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="w-[320px] max-w-[calc(100vw-2rem)] space-y-2.5 sm:w-[340px]">
            <div className="pointer-events-auto arch-panel rounded-2xl p-4 sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-md bg-blue-500/20 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-blue-300">
                  {evaluation.stageInfo.code} / 07
                </span>
                <span className="font-mono text-xs text-slate-300">
                  {evaluation.overallBuildingPercent}% Constructed
                </span>
              </div>

              <h1 className="mt-2 font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
                {evaluation.stageInfo.name}
              </h1>

              <p className="mt-1.5 text-sm font-medium text-blue-200/90">
                &ldquo;{evaluation.stageInfo.tagline}&rdquo;
              </p>

              <p className="mt-2 text-xs leading-relaxed text-slate-400">
                {evaluation.stageInfo.description}
              </p>

              {/* 8-Stage Progress Stepper */}
              <div className="mt-4">
                <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] text-slate-400">
                  <span>CONSTRUCTION SEQUENCE</span>
                  <span>
                    {evaluation.unlockedComponentsCount}/{evaluation.totalComponentsCount} STRUCTURES
                  </span>
                </div>
                <div className="grid grid-cols-8 gap-1">
                  {CONSTRUCTION_STAGES.map((st) => {
                    const reached = st.stage <= evaluation.currentStage;
                    return (
                      <button
                        key={st.stage}
                        type="button"
                        onClick={() => {
                          setSelectedTarget(null);
                          setPreviewStage(st.stage);
                          setCameraPreset(st.stage >= 5 ? 'finalShowcase' : 'aerial');
                        }}
                        title={`Preview Stage ${st.stage}: ${st.name}`}
                        className={`h-2 rounded-full transition-all hover:opacity-100 ${
                          reached
                            ? 'bg-gradient-to-r from-blue-400 to-violet-400'
                            : 'bg-white/12 hover:bg-violet-400/50'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Primary Actions */}
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onNavigate('/wing/sde')}
                  className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-blue-500"
                >
                  Start Building Skills <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={toggleFinalLook}
                  className="flex items-center gap-1.5 rounded-xl border border-violet-400/45 bg-violet-600/20 px-3.5 py-2 text-xs font-semibold text-violet-200 transition hover:bg-violet-600/35"
                >
                  <Sparkles className="h-3.5 w-3.5" /> Final Look (Stage 7)
                </button>
              </div>
            </div>

            {/* Next Architectural Milestone Card */}
            {nextComponent && (
              <div className="pointer-events-auto arch-panel hidden rounded-2xl p-4 sm:block">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Lock className="h-3.5 w-3.5 text-amber-400" />
                    <span className="font-mono text-[10px] uppercase tracking-wider text-amber-300">
                      NEXT ARCHITECTURAL UPGRADE · STAGE {nextComponent.stage}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-slate-300">
                    {Math.round(nextComponent.progress * 100)}%
                  </span>
                </div>
                <div className="mt-1 text-sm font-semibold text-white">{nextComponent.name}</div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-amber-400 transition-all duration-500"
                    style={{ width: `${Math.round(nextComponent.progress * 100)}%` }}
                  />
                </div>
                <div className="mt-2 space-y-1">
                  {nextComponent.requirements.map((r, i) => (
                    <div key={i} className="flex items-center justify-between text-[11px]">
                      <span className={r.satisfied ? 'text-emerald-300' : 'text-slate-300'}>
                        {r.satisfied ? '✓ ' : '○ '}
                        {r.label}
                      </span>
                      <span className="ml-2 shrink-0 font-mono text-[10px] text-slate-400">
                        {r.current}/{r.target}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

      </div>

      {/* Top-Right Compact Scene Controls (pinned top-right so they never wrap below the tall left Stage Monument) */}
      <div className="pointer-events-auto absolute right-4 top-4 z-20 flex items-center justify-end gap-1.5 sm:right-6 sm:top-5">
        <div className="arch-panel flex items-center gap-1 rounded-xl p-1">
          {(
            [
              { id: 'daylight', icon: Sun, label: 'Daylight' },
              { id: 'dawn', icon: Sunrise, label: 'Dawn' },
              { id: 'twilight', icon: Moon, label: 'Twilight' },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = state.settings.lightingPreset === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => updateSettings({ lightingPreset: item.id })}
                title={item.label}
                className={`rounded-lg p-2 transition ${
                  active ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
              </button>
            );
          })}
        </div>

        {!isFinalPreview && (
          <button
            type="button"
            onClick={toggleFinalLook}
            className="arch-panel flex items-center gap-1.5 rounded-xl border-violet-400/30 px-2.5 py-2 text-xs font-semibold text-violet-200 transition hover:bg-violet-600/20"
            title="Preview the finished Stage 7 Complete FDE Headquarters"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Final Look</span>
          </button>
        )}

        {!isFinalPreview && (
          <button
            type="button"
            onClick={() => setShowFinalGhost((g) => !g)}
            className={`arch-panel flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-medium transition ${
              showFinalGhost ? 'border-cyan-400/60 text-cyan-300' : 'text-slate-300 hover:text-white'
            }`}
            title="Overlay translucent hologram silhouette of the finished HQ over your live site"
          >
            <Compass className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">{showFinalGhost ? 'Ghost On' : 'Ghost Blueprint'}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => setInteriorCutaway((v) => !v)}
          className={`arch-panel flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-medium transition ${
            interiorCutaway ? 'border-blue-400/50 text-blue-300' : 'text-slate-300 hover:text-white'
          }`}
          title="Toggle architectural X-Ray interior cutaway"
        >
          <Layers className="h-3.5 w-3.5" />
          <span className="hidden xl:inline">{interiorCutaway ? 'Cutaway On' : 'X-Ray Interior'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setSelectedTarget(null);
            setCameraPreset(isFinalPreview ? 'finalShowcase' : 'aerial');
          }}
          className="arch-panel flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-medium text-slate-300 transition hover:text-white"
          title="Reset camera to aerial view"
        >
          <Eye className="h-3.5 w-3.5" />
          <span className="hidden xl:inline">Aerial</span>
        </button>
      </div>

      {/* Bottom-Right above Wing Dock: Live Construction Work Telemetry (clear of both left Next Upgrade card and bottom wing dock) */}
      {!isFinalPreview && activeConstructionWork && (
        <div className="pointer-events-none absolute bottom-20 right-4 z-20 flex justify-end sm:bottom-20 sm:right-6">
          <div className="pointer-events-auto arch-panel flex w-full max-w-[460px] items-center gap-3 rounded-2xl border-amber-400/50 px-3.5 py-2.5 shadow-2xl">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300">
              <Hammer className="h-4 w-4 animate-pulse" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-amber-300">
                <span className="inline-block h-1.5 w-1.5 animate-ping rounded-full bg-amber-400" />
                <span>LIVE CONSTRUCTION WORKING · {activeWorkWingName}</span>
              </div>
              <div className="mt-0.5 truncate text-xs font-semibold text-white">
                {activeConstructionWork.sourceLabel} → {activeConstructionWork.actionLabel}
              </div>
              <div className="mt-1.5 flex items-center gap-3">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-400 via-blue-400 to-emerald-400 transition-all duration-700"
                    style={{ width: `${Math.max(4, activeConstructionWork.nextTargetPct)}%` }}
                  />
                </div>
                <span className="shrink-0 font-mono text-[10px] text-slate-300">
                  {activeConstructionWork.prevWingPct}% →{' '}
                  <strong className="text-emerald-300">{activeConstructionWork.nextWingPct}%</strong> ·{' '}
                  {activeConstructionWork.nextTargetName} ({activeConstructionWork.nextTargetPct}%)
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleSelectTarget(activeConstructionWork.wingId)}
              className="hidden shrink-0 rounded-lg border border-amber-400/35 bg-amber-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-amber-200 transition hover:bg-amber-500/25 sm:inline-flex"
            >
              Inspect Wing
            </button>
            <button
              type="button"
              onClick={clearActiveConstructionWork}
              className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
              title="Dismiss active work overlay"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Bottom Interactive Six-Wing Quick Selector Dock */}
      <div className="pointer-events-none absolute inset-x-4 bottom-3 z-10 flex justify-center sm:inset-x-6 sm:bottom-4">
        <div className="pointer-events-auto arch-panel flex max-w-full items-center gap-1 overflow-x-auto rounded-2xl p-1.5">
          <button
            type="button"
            onClick={() => handleSelectTarget('core')}
            className={`shrink-0 rounded-xl px-2.5 py-1.5 text-left transition ${
              selectedTarget === 'core'
                ? 'bg-blue-600/25 text-white ring-1 ring-blue-400/50'
                : 'hover:bg-white/[0.06] text-slate-300'
            }`}
          >
            <div className="font-mono text-[9px] uppercase text-blue-300">CORE</div>
            <div className="text-[11px] font-semibold">FDE Atrium</div>
          </button>

          {WINGS.map((w) => {
            const m = evaluation.wingMetrics[w.id];
            const active = selectedTarget === w.id;
            const workingHere = !isFinalPreview && activeConstructionWork?.wingId === w.id;
            return (
              <button
                key={w.id}
                type="button"
                onClick={() => handleSelectTarget(w.id)}
                className={`shrink-0 rounded-xl px-2.5 py-1.5 text-left transition ${
                  workingHere
                    ? 'bg-amber-500/20 text-white ring-1 ring-amber-400/60'
                    : active
                      ? 'bg-white/10 text-white ring-1 ring-white/25'
                      : 'hover:bg-white/[0.06] text-slate-300'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${workingHere ? 'animate-ping' : ''}`}
                    style={{ backgroundColor: workingHere ? '#f59e0b' : w.accentHex }}
                  />
                  <span className="font-mono text-[9px] text-slate-400">
                    {isFinalPreview ? `S${previewStage}` : `S${m.wingStage}`} · {m.weightedProgress}%
                  </span>
                </div>
                <div className="text-[11px] font-semibold">{w.shortName}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Slide-In Room Inspector when any 3D Wing or Atrium is Clicked */}
      {selectedTarget && (
        <div className="absolute bottom-20 right-4 top-20 z-20 w-[calc(100vw-2rem)] max-w-md sm:right-6">
          <RoomInspectorDrawer
            target={selectedTarget}
            onClose={() => {
              setSelectedTarget(null);
              setCameraPreset(isFinalPreview ? 'finalShowcase' : 'aerial');
            }}
            onNavigate={onNavigate}
            onOpenSkill={onOpenSkill}
          />
        </div>
      )}
    </div>
  );
};

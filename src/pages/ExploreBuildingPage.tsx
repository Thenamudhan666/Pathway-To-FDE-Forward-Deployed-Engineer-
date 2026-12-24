import React, { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Compass,
  Eye,
  Layers,
  Lock,
  Moon,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Sunrise,
} from 'lucide-react';
import { HeadquartersScene, type CameraPresetKey } from '@/components/building/HeadquartersScene';
import type { InspectTarget } from '@/components/building/ArchitecturalWings';
import { RoomInspectorDrawer } from '@/components/common/RoomInspectorDrawer';
import { CONSTRUCTION_STAGES } from '@/engine/constructionEngine';
import { WINGS } from '@/data/wings';
import { useCareerStore } from '@/store/useCareerStore';

interface ExploreBuildingPageProps {
  onNavigate: (path: string) => void;
  onOpenSkill: (skillId: string) => void;
}

export const ExploreBuildingPage: React.FC<ExploreBuildingPageProps> = ({
  onNavigate,
  onOpenSkill,
}) => {
  const { evaluation, state, updateSettings, activeConstructionWork } = useCareerStore();
  const [selectedTarget, setSelectedTarget] = useState<InspectTarget | null>('core');
  const [cameraPreset, setCameraPreset] = useState<CameraPresetKey>('aerial');
  const [interiorCutaway, setInteriorCutaway] = useState(false);
  const [activeFloor, setActiveFloor] = useState<'all' | 0 | 1 | 2 | 3>('all');
  const [blueprintPreviewMode, setBlueprintPreviewMode] = useState(false);
  const [previewStage, setPreviewStage] = useState<number>(evaluation.currentStage);
  const [showBlueprintPanel, setShowBlueprintPanel] = useState(false);

  const handleSelectTarget = (target: InspectTarget) => {
    setSelectedTarget(target);
    setCameraPreset(target);
  };

  return (
    <div className="relative h-full w-full">
      {/* 3D Interactive Architectural Explorer */}
      <HeadquartersScene
        evaluation={evaluation}
        selectedTarget={selectedTarget}
        onSelectTarget={handleSelectTarget}
        cameraPreset={cameraPreset}
        interiorCutaway={interiorCutaway}
        activeFloor={activeFloor}
        blueprintStageOverride={blueprintPreviewMode ? previewStage : null}
        activeWork={blueprintPreviewMode ? null : activeConstructionWork}
        lightingPreset={state.settings.lightingPreset}
        graphicsQuality={state.settings.graphicsQuality}
      />

      {/* Left Architectural Navigation & Floor / Camera Controls */}
      <div className="absolute left-4 top-4 z-10 flex w-72 max-w-[calc(100vw-2rem)] flex-col gap-3 sm:left-5 sm:top-5">
        <div className="arch-panel rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-blue-400">
              <Compass className="h-3.5 w-3.5" /> ARCHITECTURAL EXPLORER
            </div>
            <span className="font-mono text-[10px] text-slate-400">
              REAL: S{evaluation.currentStage}/7
            </span>
          </div>

          {/* Camera Views */}
          <div className="mt-3">
            <div className="mb-1.5 font-mono text-[10px] text-slate-500">CAMERA VIEWPOINT</div>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: 'aerial', label: 'Aerial Master' },
                { id: 'ground', label: 'Ground Walk' },
                { id: 'core', label: 'Central Atrium' },
              ].map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => {
                    setCameraPreset(v.id as InspectTarget | 'aerial' | 'ground');
                    if (v.id === 'core') setSelectedTarget('core');
                  }}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                    cameraPreset === v.id
                      ? 'border-blue-400/60 bg-blue-600/25 text-white'
                      : 'border-white/10 bg-white/[0.02] text-slate-300 hover:bg-white/[0.06]'
                  }`}
                >
                  {v.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setInteriorCutaway((c) => !c)}
                className={`flex items-center justify-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                  interiorCutaway
                    ? 'border-violet-400/60 bg-violet-600/25 text-white'
                    : 'border-white/10 bg-white/[0.02] text-slate-300 hover:bg-white/[0.06]'
                }`}
              >
                <Layers className="h-3 w-3" /> {interiorCutaway ? 'Cutaway ON' : 'Interior X-Ray'}
              </button>
            </div>
          </div>

          {/* Floor Navigation */}
          <div className="mt-3">
            <div className="mb-1.5 font-mono text-[10px] text-slate-500">FLOOR LEVEL FILTER</div>
            <div className="grid grid-cols-5 gap-1">
              {(['all', 0, 1, 2, 3] as const).map((fl) => (
                <button
                  key={String(fl)}
                  type="button"
                  onClick={() => setActiveFloor(fl)}
                  className={`rounded-lg border py-1.5 font-mono text-[10px] font-semibold transition ${
                    activeFloor === fl
                      ? 'border-blue-400 bg-blue-600/25 text-white'
                      : 'border-white/10 bg-white/[0.02] text-slate-400 hover:text-white'
                  }`}
                >
                  {fl === 'all' ? 'ALL' : fl === 0 ? 'FND' : `L${fl}`}
                </button>
              ))}
            </div>
          </div>

          {/* Wing Directory */}
          <div className="mt-3">
            <div className="mb-1.5 font-mono text-[10px] text-slate-500">CLICK WING / ROOM TO INSPECT</div>
            <div className="space-y-1">
              {WINGS.map((w) => {
                const m = evaluation.wingMetrics[w.id];
                const active = selectedTarget === w.id;
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => handleSelectTarget(w.id)}
                    className={`flex w-full items-center justify-between rounded-lg border px-2.5 py-1.5 text-left text-xs transition ${
                      active
                        ? 'border-white/25 bg-white/10 text-white'
                        : 'border-white/5 bg-white/[0.02] text-slate-300 hover:bg-white/[0.06]'
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: w.accentHex }} />
                      <span className="truncate">{w.shortName}</span>
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">
                      S{m.wingStage} · {m.weightedProgress}%
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Lighting Preset */}
          <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3">
            <span className="font-mono text-[10px] text-slate-400">LIGHTING</span>
            <div className="flex gap-1">
              {(
                [
                  { id: 'daylight', icon: Sun },
                  { id: 'dawn', icon: Sunrise },
                  { id: 'twilight', icon: Moon },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const active = state.settings.lightingPreset === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => updateSettings({ lightingPreset: item.id })}
                    className={`rounded-md p-1.5 ${
                      active ? 'bg-blue-600 text-white' : 'bg-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Read-Only Final Look & Blueprint Vision Preview */}
        <div className="arch-panel rounded-2xl p-3.5 space-y-2.5">
          <button
            type="button"
            onClick={() => {
              const enableFinal = !(blueprintPreviewMode && previewStage === 7);
              setBlueprintPreviewMode(enableFinal);
              setPreviewStage(enableFinal ? 7 : evaluation.currentStage);
              setCameraPreset(enableFinal ? 'finalShowcase' : 'aerial');
              if (enableFinal) setSelectedTarget(null);
            }}
            className={`flex w-full items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold transition ${
              blueprintPreviewMode && previewStage === 7
                ? 'border-violet-400/70 bg-violet-600/30 text-white'
                : 'border-violet-400/35 bg-violet-600/15 text-violet-200 hover:bg-violet-600/25'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            {blueprintPreviewMode && previewStage === 7
              ? 'Exit Final Look (Return to Live Site)'
              : 'Preview Final Look (Stage 7 HQ)'}
          </button>

          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-cyan-300">
              <Eye className="h-3.5 w-3.5" /> Blueprint Vision (Read-Only)
            </span>
            <button
              type="button"
              onClick={() => {
                const next = !blueprintPreviewMode;
                setBlueprintPreviewMode(next);
                if (next) setPreviewStage(Math.min(7, evaluation.currentStage + 1));
              }}
              className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold transition ${
                blueprintPreviewMode
                  ? 'bg-cyan-500/25 text-cyan-200 ring-1 ring-cyan-400/50'
                  : 'bg-white/10 text-slate-400'
              }`}
            >
              {blueprintPreviewMode ? 'PREVIEWING' : 'OFF'}
            </button>
          </div>

          {blueprintPreviewMode && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between font-mono text-[10px] text-cyan-200">
                <span>Previewing Stage {previewStage}/7</span>
                <span>{CONSTRUCTION_STAGES[previewStage].name}</span>
              </div>
              <input
                type="range"
                min={0}
                max={7}
                step={1}
                value={previewStage}
                onChange={(e) => setPreviewStage(Number(e.target.value))}
                className="w-full accent-cyan-400"
              />
              <p className="text-[10px] text-amber-300/90">
                Simulation only — does not alter your actual Stage {evaluation.currentStage} progress.
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowBlueprintPanel((v) => !v)}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] py-2 text-xs font-medium text-slate-200 hover:bg-white/10"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            {showBlueprintPanel ? 'Hide All 24 Building Components' : 'Inspect All 24 Building Components'}
          </button>
        </div>
      </div>

      {/* Right Interactive Room Inspector Drawer */}
      {selectedTarget && !showBlueprintPanel && (
        <div className="absolute bottom-4 right-4 top-4 z-20 w-[calc(100vw-2rem)] max-w-md sm:right-5 sm:top-5">
          <RoomInspectorDrawer
            target={selectedTarget}
            onClose={() => setSelectedTarget(null)}
            onNavigate={onNavigate}
            onOpenSkill={onOpenSkill}
          />
        </div>
      )}

      {/* Full 24-Component Architectural Dependency Matrix Overlay */}
      {showBlueprintPanel && (
        <div className="absolute bottom-4 right-4 top-4 z-20 flex w-[calc(100vw-2rem)] max-w-lg flex-col overflow-hidden rounded-2xl arch-panel shadow-2xl sm:right-5 sm:top-5">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
            <div>
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-blue-400">
                <Building2 className="h-3.5 w-3.5" /> CONSTRUCTION ENGINE DEPENDENCY MAP
              </div>
              <h3 className="mt-0.5 font-display text-base font-bold text-white">
                All Building Components ({evaluation.unlockedComponentsCount}/{evaluation.totalComponentsCount} Unlocked)
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setShowBlueprintPanel(false)}
              className="rounded-lg border border-white/10 px-2.5 py-1 text-xs text-slate-300 hover:bg-white/10"
            >
              Close
            </button>
          </div>
          <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
            {evaluation.componentList
              .filter((c) => c.stage > 0)
              .map((comp) => (
                <div
                  key={comp.id}
                  className={`rounded-xl border p-3.5 ${
                    comp.unlocked
                      ? 'border-emerald-500/30 bg-emerald-500/[0.06]'
                      : 'border-white/10 bg-[#0e131c]/80'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {comp.unlocked ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      ) : (
                        <Lock className="h-3.5 w-3.5 text-slate-500" />
                      )}
                      <span className="text-xs font-semibold text-white">{comp.name}</span>
                    </div>
                    <span className="font-mono text-[10px] text-slate-400">
                      STAGE {comp.stage} · {Math.round(comp.progress * 100)}%
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-400">{comp.description}</p>
                  <div className="mt-2 space-y-1">
                    {comp.requirements.map((r, i) => (
                      <div key={i} className="flex items-center justify-between text-[11px]">
                        <span className={r.satisfied ? 'text-emerald-300' : 'text-slate-300'}>
                          {r.satisfied ? '✓ ' : '• '}
                          {r.label}
                        </span>
                        <span className="font-mono text-[10px] text-slate-400">
                          {r.current}/{r.target}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
};

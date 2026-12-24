import React, { useState } from 'react';
import {
  ArrowRight,
  Compass,
  Eye,
  Layers,
  Lock,
  Moon,
  Sun,
  Sunrise,
} from 'lucide-react';
import { HeadquartersScene } from '@/components/building/HeadquartersScene';
import type { InspectTarget } from '@/components/building/ArchitecturalWings';
import { RoomInspectorDrawer } from '@/components/common/RoomInspectorDrawer';
import { CONSTRUCTION_STAGES } from '@/engine/constructionEngine';
import { WINGS } from '@/data/wings';
import { useCareerStore } from '@/store/useCareerStore';

interface HomeConstructionPageProps {
  onNavigate: (path: string) => void;
  onOpenSkill: (skillId: string) => void;
}

export const HomeConstructionPage: React.FC<HomeConstructionPageProps> = ({
  onNavigate,
  onOpenSkill,
}) => {
  const { evaluation, state, updateSettings } = useCareerStore();
  const [selectedTarget, setSelectedTarget] = useState<InspectTarget | null>(null);
  const [cameraPreset, setCameraPreset] = useState<InspectTarget | 'aerial' | 'ground'>('aerial');
  const [interiorCutaway, setInteriorCutaway] = useState(false);

  const nextComponent = evaluation.nextLockedComponents[0] || null;

  const handleSelectTarget = (target: InspectTarget) => {
    setSelectedTarget(target);
    setCameraPreset(target);
  };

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
        blueprintStageOverride={null}
        lightingPreset={state.settings.lightingPreset}
        graphicsQuality={state.settings.graphicsQuality}
      />

      {/* Top-Left Architectural Stage Monument Overlay */}
      <div className="pointer-events-none absolute left-4 top-4 z-10 max-w-sm space-y-2.5 sm:left-6 sm:top-6">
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
                  <div
                    key={st.stage}
                    title={`Stage ${st.stage}: ${st.name}`}
                    className={`h-1.5 rounded-full transition-all ${
                      reached
                        ? 'bg-gradient-to-r from-blue-400 to-violet-400'
                        : 'bg-white/10'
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
              onClick={() => onNavigate('/explore')}
              className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/10"
            >
              <Compass className="h-3.5 w-3.5" /> Explore Building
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

      {/* Top-Right Compact Scene Controls */}
      <div className="absolute right-4 top-4 z-10 flex items-center gap-2 sm:right-6 sm:top-6">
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

        <button
          type="button"
          onClick={() => setInteriorCutaway((v) => !v)}
          className={`arch-panel flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium transition ${
            interiorCutaway ? 'border-blue-400/50 text-blue-300' : 'text-slate-300 hover:text-white'
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          <span className="hidden md:inline">{interiorCutaway ? 'Cutaway On' : 'X-Ray Interior'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setSelectedTarget(null);
            setCameraPreset('aerial');
          }}
          className="arch-panel flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-300 transition hover:text-white"
        >
          <Eye className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Aerial</span>
        </button>
      </div>

      {/* Bottom Interactive Six-Wing Quick Selector Dock */}
      <div className="pointer-events-none absolute inset-x-4 bottom-4 z-10 flex justify-center sm:inset-x-6 sm:bottom-5">
        <div className="pointer-events-auto arch-panel flex max-w-full items-center gap-1.5 overflow-x-auto rounded-2xl p-2">
          <button
            type="button"
            onClick={() => handleSelectTarget('core')}
            className={`shrink-0 rounded-xl px-3 py-1.5 text-left transition ${
              selectedTarget === 'core'
                ? 'bg-blue-600/25 text-white ring-1 ring-blue-400/50'
                : 'hover:bg-white/[0.06] text-slate-300'
            }`}
          >
            <div className="font-mono text-[9px] uppercase text-blue-300">CORE</div>
            <div className="text-xs font-semibold">FDE Atrium</div>
          </button>

          {WINGS.map((w) => {
            const m = evaluation.wingMetrics[w.id];
            const active = selectedTarget === w.id;
            return (
              <button
                key={w.id}
                type="button"
                onClick={() => handleSelectTarget(w.id)}
                className={`shrink-0 rounded-xl px-3 py-1.5 text-left transition ${
                  active
                    ? 'bg-white/10 text-white ring-1 ring-white/25'
                    : 'hover:bg-white/[0.06] text-slate-300'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: w.accentHex }} />
                  <span className="font-mono text-[9px] text-slate-400">
                    S{m.wingStage} · {m.weightedProgress}%
                  </span>
                </div>
                <div className="text-xs font-semibold">{w.shortName}</div>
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
              setCameraPreset('aerial');
            }}
            onNavigate={onNavigate}
            onOpenSkill={onOpenSkill}
          />
        </div>
      )}
    </div>
  );
};

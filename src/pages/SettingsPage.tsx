import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Download,
  LogIn,
  LogOut,
  Monitor,
  Trash2,
  Upload,
} from 'lucide-react';
import { useCareerStore } from '@/store/useCareerStore';

interface SettingsPageProps {
  onOpenAuth: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ onOpenAuth }) => {
  const {
    user,
    logout,
    backendMode,
    state,
    updateSettings,
    exportBackupJson,
    importBackupJson,
    resetProgress,
  } = useCareerStore();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmResetStep, setConfirmResetStep] = useState(0);

  const handleExport = () => {
    const json = exportBackupJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fde-ascension-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Backup JSON downloaded cleanly.');
    setErrorMsg(null);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      await importBackupJson(text);
      setStatusMsg('Backup restored and headquarters recalculated successfully.');
      setErrorMsg(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Invalid backup JSON file.');
      setStatusMsg(null);
    }
    e.target.value = '';
  };

  const handleReset = async () => {
    if (confirmResetStep === 0) {
      setConfirmResetStep(1);
      return;
    }
    await resetProgress();
    setConfirmResetStep(0);
    setStatusMsg('All progress reset to Stage 0 Empty Construction Site.');
    setErrorMsg(null);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-5 sm:p-8">
      <div>
        <div className="font-mono text-[11px] uppercase tracking-widest text-blue-400">
          PLATFORM CONFIGURATION, PERSISTENCE & BACKUP
        </div>
        <h1 className="mt-1 font-display text-3xl font-bold text-white">Settings</h1>
      </div>

      {statusMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" /> {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
          <AlertTriangle className="h-4 w-4 text-rose-400" /> {errorMsg}
        </div>
      )}

      {/* Account & Database Persistence */}
      <section className="arch-panel-solid rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-slate-300">
          <Database className="h-4 w-4 text-blue-400" /> Account & Persistent Backend
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#0d1118] p-4">
          <div>
            <div className="text-sm font-bold text-white">
              {user ? user.displayName : 'Local Workspace (Guest Mode)'}
            </div>
            <div className="mt-0.5 font-mono text-xs text-slate-400">
              {user ? user.email : 'Create an account to bind progress across sign-out & sign-in'}
            </div>
            <div className="mt-1.5 inline-flex items-center gap-1.5 rounded bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
              Active Engine:{' '}
              {backendMode === 'sqlite-api'
                ? 'Local SQLite Relational Server (/api)'
                : 'Local Multi-User Browser Vault (Offline Fallback)'}
            </div>
          </div>

          {user ? (
            <button
              type="button"
              onClick={() => logout()}
              className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
            >
              <LogIn className="h-3.5 w-3.5" /> Sign In / Create Account
            </button>
          )}
        </div>

        <p className="text-xs text-slate-400">
          A complete production PostgreSQL / Supabase RLS migration schema covering all 18 entities is included in{' '}
          <code className="rounded bg-white/5 px-1.5 py-0.5 text-slate-200">
            supabase/migrations/001_fde_ascension_schema.sql
          </code>{' '}
          behind the replaceable <code className="rounded bg-white/5 px-1.5 py-0.5 text-slate-200">DataRepository</code> adapter.
        </p>
      </section>

      {/* 3D Visualization Preferences */}
      <section className="arch-panel-solid rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-slate-300">
          <Monitor className="h-4 w-4 text-violet-400" /> 3D Architectural Rendering Preferences
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs text-slate-400">3D Graphics Quality</label>
            <div className="grid grid-cols-3 gap-1.5">
              {(['high', 'balanced', 'performance'] as const).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => updateSettings({ graphicsQuality: q })}
                  className={`rounded-xl border py-2 font-mono text-xs uppercase transition ${
                    state.settings.graphicsQuality === q
                      ? 'border-blue-400 bg-blue-600/25 text-white'
                      : 'border-white/10 bg-[#0d1118] text-slate-400 hover:text-white'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs text-slate-400">Default Architectural Lighting</label>
            <div className="grid grid-cols-3 gap-1.5">
              {(['daylight', 'dawn', 'twilight'] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => updateSettings({ lightingPreset: l })}
                  className={`rounded-xl border py-2 font-mono text-xs uppercase transition ${
                    state.settings.lightingPreset === l
                      ? 'border-blue-400 bg-blue-600/25 text-white'
                      : 'border-white/10 bg-[#0d1118] text-slate-400 hover:text-white'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Data Backup & Restore */}
      <section className="arch-panel-solid rounded-2xl p-6 space-y-4">
        <div className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-300">
          Data Backup & Portability
        </div>
        <p className="text-xs text-slate-400">
          Export your complete FDE Ascension state (all 371 skill records, evidence links, projects, certifications, labs, interviews, 52-week logs, readiness audits, and construction timeline) as portable JSON.
        </p>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-500"
          >
            <Download className="h-4 w-4" /> Export Full JSON Backup
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/10"
          >
            <Upload className="h-4 w-4" /> Restore from Backup JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>
      </section>

      {/* Danger Zone: Reset */}
      <section className="rounded-2xl border border-rose-500/30 bg-rose-500/[0.05] p-6 space-y-3">
        <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-rose-300">
          <Trash2 className="h-4 w-4" /> Reset Construction Site to Stage 0
        </div>
        <p className="text-xs text-slate-400">
          Permanently clears all tracked progress for the active profile and returns the headquarters to the empty construction plot. Export a JSON backup first if you want a snapshot.
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="rounded-xl border border-rose-500/50 bg-rose-600/20 px-4 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-600/35"
          >
            {confirmResetStep === 0 ? 'Reset All Progress' : 'Click Again to Permanently Reset to Stage 0'}
          </button>
          {confirmResetStep === 1 && (
            <button
              type="button"
              onClick={() => setConfirmResetStep(0)}
              className="rounded-xl border border-white/10 px-3 py-2 text-xs text-slate-300"
            >
              Cancel
            </button>
          )}
        </div>
      </section>
    </div>
  );
};

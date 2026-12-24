import React, { useState } from 'react';
import {
  AlertOctagon,
  Award,
  CheckCircle2,
  ExternalLink,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import {
  ACTIVE_CERTIFICATIONS,
  CERTIFICATION_LAST_VERIFIED,
  CREDENTIAL_DISTINCTIONS,
  RETIRED_CERTIFICATIONS,
} from '@/data/certifications';
import { WINGS_BY_ID } from '@/data/wings';
import { useCareerStore } from '@/store/useCareerStore';
import type { CertificationDefinition, CertificationStatus } from '@/types/fde';

const CERT_STATUSES: CertificationStatus[] = [
  'Interested',
  'Preparing',
  'Scheduled',
  'Passed',
  'Failed',
  'Expired',
];

export const CertificationsPage: React.FC = () => {
  const { state, updateCertification } = useCareerStore();
  const [issuerFilter, setIssuerFilter] = useState<string>('ALL');
  const [confirmPassCert, setConfirmPassCert] = useState<CertificationDefinition | null>(null);
  const [passDate, setPassDate] = useState(new Date().toISOString().slice(0, 10));
  const [credUrl, setCredUrl] = useState('');

  const issuers = ['ALL', ...Array.from(new Set(ACTIVE_CERTIFICATIONS.map((c) => c.issuer)))];
  const filtered = ACTIVE_CERTIFICATIONS.filter(
    (c) => issuerFilter === 'ALL' || c.issuer === issuerFilter
  );

  const earnedCerts = ACTIVE_CERTIFICATIONS.filter(
    (c) => state.certifications[c.id]?.status === 'Passed' && state.certifications[c.id]?.confirmedPassed
  );

  const handleStatusChange = (cert: CertificationDefinition, nextStatus: CertificationStatus) => {
    if (nextStatus === 'Passed') {
      setConfirmPassCert(cert);
      setPassDate(state.certifications[cert.id]?.passedDate || new Date().toISOString().slice(0, 10));
      setCredUrl(state.certifications[cert.id]?.credentialUrl || '');
      return;
    }
    updateCertification(cert.id, { status: nextStatus, confirmedPassed: false });
  };

  const handleConfirmPassed = async () => {
    if (!confirmPassCert) return;
    await updateCertification(confirmPassCert.id, {
      status: 'Passed',
      confirmedPassed: true,
      passedDate: passDate,
      credentialUrl: credUrl.trim() || undefined,
    });
    setConfirmPassCert(null);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-5 sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-widest text-amber-400">
            VERIFIED PRODUCTION CERTIFICATIONS // LAST VERIFIED {CERTIFICATION_LAST_VERIFIED}
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-white">Certification Tracker</h1>
          <p className="mt-1 max-w-3xl text-sm text-slate-400">
            24 active industry-backed professional & vendor certifications verified for December 2026, plus 6 recently retired exams to avoid. Confirmed passed credentials illuminate physical monoliths in your 3D Headquarters Atrium.
          </p>
        </div>
        <div className="arch-panel-solid rounded-xl px-4 py-2.5 text-right">
          <div className="font-mono text-[10px] text-slate-400">ATRIUM MONOLITHS LIT</div>
          <div className="font-display text-2xl font-bold text-amber-300">
            {earnedCerts.length} Earned
          </div>
        </div>
      </div>

      {/* Key 2026 Certification Updates Alert */}
      <div className="rounded-2xl border border-rose-500/35 bg-rose-500/[0.07] p-5">
        <div className="flex items-start gap-3">
          <AlertOctagon className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
          <div className="space-y-2">
            <h2 className="font-display text-base font-bold text-rose-200">
              Recently Retired / Retiring Exams — Do NOT Book (Verified {CERTIFICATION_LAST_VERIFIED})
            </h2>
            <p className="text-xs text-rose-100/80">
              Microsoft replaced AI-102, AI-900, DP-100, and AZ-204 in mid-2026 with AI-103, AI-901, AI-300, and AI-200. HashiCorp replaced Terraform 003 with 004 (Terraform 1.12). Official US/base fees exclude local taxes (e.g., 18% GST in India); always verify regional checkout pricing before booking.
            </p>
            <div className="grid gap-2 pt-1 sm:grid-cols-2 lg:grid-cols-3">
              {RETIRED_CERTIFICATIONS.map((r) => (
                <div
                  key={r.id}
                  className="rounded-lg border border-rose-500/25 bg-[#160f14] px-3 py-2 text-xs"
                >
                  <div className="flex items-center justify-between font-mono text-[11px] font-bold text-rose-300">
                    <span>{r.examCode}</span>
                    {r.replacementCode && (
                      <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] text-emerald-300">
                        Use {r.replacementCode}
                      </span>
                    )}
                  </div>
                  <div className="mt-1 text-[11px] text-slate-300">{r.retirementNotice}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Atrium Achievement Display Preview */}
      {earnedCerts.length > 0 && (
        <section className="arch-panel-solid rounded-2xl border-amber-400/30 p-5">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-amber-300">
            <Sparkles className="h-3.5 w-3.5" /> CENTRAL ATRIUM ACHIEVEMENT DISPLAYS
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {earnedCerts.map((c) => {
              const p = state.certifications[c.id];
              return (
                <div
                  key={c.id}
                  className="rounded-xl border border-amber-400/35 bg-gradient-to-b from-amber-500/15 to-transparent p-3.5"
                >
                  <div className="flex items-center justify-between font-mono text-[10px] text-amber-300">
                    <span>{c.examCode}</span>
                    <span>PASSED {p?.passedDate}</span>
                  </div>
                  <div className="mt-1 text-xs font-bold text-white">{c.name}</div>
                  <div className="mt-1 text-[11px] text-slate-400">{c.issuer}</div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Issuer Filter */}
      <div className="flex flex-wrap gap-1.5">
        {issuers.map((iss) => (
          <button
            key={iss}
            type="button"
            onClick={() => setIssuerFilter(iss)}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              issuerFilter === iss
                ? 'bg-blue-600 text-white'
                : 'border border-white/10 bg-[#141922] text-slate-300 hover:bg-white/[0.08]'
            }`}
          >
            {iss}
          </button>
        ))}
      </div>

      {/* Active Certifications Grid */}
      <div className="grid gap-4 lg:grid-cols-2">
        {filtered.map((cert) => {
          const prog = state.certifications[cert.id];
          const status: CertificationStatus = prog?.status || 'Interested';
          const wing = WINGS_BY_ID[cert.wingId];

          return (
            <div key={cert.id} className="arch-panel-solid flex flex-col justify-between rounded-2xl p-5">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="rounded px-2 py-0.5 font-mono text-[10px] font-semibold uppercase"
                      style={{ backgroundColor: wing.accentSoft, color: wing.accentHex }}
                    >
                      {cert.issuer} · {cert.examCode}
                    </span>
                    <span className="rounded bg-white/5 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                      {cert.credentialType}
                    </span>
                  </div>
                  <span className="font-mono text-xs font-semibold text-white">
                    {cert.fee} {cert.fee.includes('USD') || cert.fee === 'Verify portal' ? '' : cert.currency}
                  </span>
                </div>

                <h3 className="mt-2 font-display text-base font-bold text-white">{cert.name}</h3>
                <div className="mt-1 font-mono text-[11px] text-slate-400">
                  {cert.examFormat} · {cert.duration} · Validity: {cert.validity} · Prep: {cert.recommendedPrepTime}
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {cert.skillsValidated.map((sk) => (
                    <span key={sk} className="rounded bg-white/[0.04] px-2 py-0.5 text-[11px] text-slate-300">
                      {sk}
                    </span>
                  ))}
                </div>

                <div className="mt-3 space-y-1 text-xs text-slate-400">
                  <div>
                    <strong className="text-slate-300">Hands-On Requirement:</strong> {cert.handsOnLabRequirements}
                  </div>
                  <div>
                    <strong className="text-slate-300">Renewal:</strong> {cert.renewalRequirements}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] pt-3">
                <div className="flex items-center gap-2">
                  <select
                    value={status}
                    onChange={(e) => handleStatusChange(cert, e.target.value as CertificationStatus)}
                    className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs font-semibold focus:outline-none ${
                      status === 'Passed'
                        ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                        : status === 'Preparing' || status === 'Scheduled'
                          ? 'border-blue-500/50 bg-blue-500/15 text-blue-200'
                          : 'border-white/10 bg-[#0d1118] text-slate-300'
                    }`}
                  >
                    {CERT_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  {status === 'Passed' && prog?.confirmedPassed && (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  )}
                </div>

                <a
                  href={cert.officialUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-400 hover:underline"
                >
                  Official Portal <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {/* Credential Distinction Reference (PDF Page 12 Section C) */}
      <section className="arch-panel-solid rounded-2xl p-6">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 text-amber-400" />
          <h2 className="font-display text-lg font-bold text-white">
            Credential Distinction (Never Equate Course Certificates to Pro Certifications)
          </h2>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          {CREDENTIAL_DISTINCTIONS.map((tier) => (
            <div key={tier.tier} className="rounded-xl border border-white/10 bg-[#0e131b] p-4">
              <div className="text-xs font-bold text-white">{tier.tier}</div>
              <p className="mt-1.5 text-[11px] text-slate-400">{tier.description}</p>
              <p className="mt-2 text-[11px] text-slate-300">
                <strong>Examples:</strong> {tier.examples}
              </p>
              <p className="mt-2 text-[11px] text-blue-300">{tier.fdeStanding}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Explicit Pass Confirmation Modal */}
      {confirmPassCert && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
          onClick={() => setConfirmPassCert(null)}
        >
          <div
            className="arch-panel w-full max-w-md rounded-2xl p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2 text-amber-300">
                <Award className="h-5 w-5" />
                <span className="font-mono text-xs uppercase tracking-wider">CONFIRM VERIFIED PASS</span>
              </div>
              <button onClick={() => setConfirmPassCert(null)} className="text-slate-400 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>
            <h3 className="mt-2 font-display text-lg font-bold text-white">{confirmPassCert.name}</h3>
            <p className="mt-1 text-xs text-slate-400">
              Confirm that you have officially passed proctored exam <strong>{confirmPassCert.examCode}</strong>. This illuminates a credential monolith inside your 3D Headquarters Atrium.
            </p>
            <div className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs text-slate-400">Date Passed</label>
                <input
                  type="date"
                  value={passDate}
                  onChange={(e) => setPassDate(e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-[#0d1118] px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  Credly / Issuing Body Verification URL (optional)
                </label>
                <input
                  type="url"
                  value={credUrl}
                  onChange={(e) => setCredUrl(e.target.value)}
                  placeholder="https://www.credly.com/badges/..."
                  className="w-full rounded-lg border border-white/10 bg-[#0d1118] px-3 py-2 text-xs text-white"
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmPassCert(null)}
                className="rounded-lg border border-white/10 px-4 py-2 text-xs text-slate-300 hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmPassed}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
              >
                Confirm Official Pass
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

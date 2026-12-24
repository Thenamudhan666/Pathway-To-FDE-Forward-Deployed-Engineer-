import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  ExternalLink,
  Layers,
  Search,
  Wrench,
} from 'lucide-react';
import {
  AGENT_FRAMEWORKS_MATRIX,
  FDE_DELIVERY_LIFECYCLE,
  MASTER_LEARNING_TRACKS,
  ROLE_COMPARISON_MATRIX,
  WINGS,
  WINGS_BY_ID,
} from '@/data/wings';
import { LEARNING_RESOURCES, TOOLS_LIBRARY } from '@/data/readinessAndPlan';
import { useCareerStore } from '@/store/useCareerStore';

interface MasterRoadmapPageProps {
  onNavigate: (path: string) => void;
}

type TabKey = 'venn' | 'tracks' | 'frameworks' | 'tools' | 'resources';

export const MasterRoadmapPage: React.FC<MasterRoadmapPageProps> = ({ onNavigate }) => {
  const { evaluation } = useCareerStore();
  const [tab, setTab] = useState<TabKey>('venn');
  const [toolFilter, setToolFilter] = useState<'ALL' | 'Established' | 'Emerging' | 'Deprecated'>('ALL');
  const [toolSearch, setToolSearch] = useState('');
  const [resTier, setResTier] = useState<number | 'ALL'>('ALL');
  const [resSearch, setResSearch] = useState('');

  const filteredTools = TOOLS_LIBRARY.filter((t) => {
    if (toolFilter !== 'ALL' && t.maturity !== toolFilter) return false;
    if (
      toolSearch &&
      !`${t.name} ${t.category} ${t.purpose} ${t.note}`.toLowerCase().includes(toolSearch.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const filteredResources = LEARNING_RESOURCES.filter((r) => {
    if (resTier !== 'ALL' && r.tier !== resTier) return false;
    if (
      resSearch &&
      !`${r.name} ${r.provider} ${r.relatedTopic} ${r.whatToLearn}`
        .toLowerCase()
        .includes(resSearch.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-5 sm:p-8">
      <div>
        <div className="font-mono text-[11px] uppercase tracking-widest text-blue-400">
          MASTER ARCHITECTURE // TABS 01, 03B, 08, 15 & 16
        </div>
        <h1 className="mt-1 font-display text-3xl font-bold text-white">FDE Master Roadmap & Reference</h1>
        <p className="mt-1 max-w-3xl text-sm text-slate-400">
          Complete Forward Deployed Engineer specialization blueprint: 3-pillar Venn convergence, role comparison vs SDE/MLE/AIE/SA/TC, 6-stage client delivery lifecycle, dependency tracks, 12-framework agent matrix, 64 tools, and 64 ranked resources.
        </p>
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-3">
        {[
          { key: 'venn', label: 'FDE Venn, Role Matrix & Lifecycle' },
          { key: 'tracks', label: '5 Master Dependency Chains' },
          { key: 'frameworks', label: '12 Agentic Frameworks Matrix (03B)' },
          { key: 'tools', label: `Tools & Maturity (${TOOLS_LIBRARY.length})` },
          { key: 'resources', label: `Ranked Resources (${LEARNING_RESOURCES.length})` },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key as TabKey)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
              tab === t.key
                ? 'bg-blue-600 text-white'
                : 'border border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.08]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: Interactive FDE Venn Diagram + Role Matrix + 6-Stage Lifecycle */}
      {tab === 'venn' && (
        <div className="space-y-6">
          {/* Interactive SVG Venn Diagram (Page 2 of PDF) */}
          <div className="grid gap-6 lg:grid-cols-5">
            <div className="arch-panel-solid flex flex-col items-center justify-center rounded-2xl p-6 lg:col-span-3">
              <div className="mb-2 font-mono text-[10px] uppercase tracking-widest text-slate-400">
                THE 3 CRITICAL PILLARS & 3 OVERLAPPING SPECIALIZATIONS (CLICK ANY WING)
              </div>
              <svg viewBox="0 0 600 440" className="w-full max-w-xl select-none">
                {/* Circle 1: SDE (Top Left) */}
                <g className="cursor-pointer" onClick={() => onNavigate('/wing/sde')}>
                  <circle cx="220" cy="170" r="132" fill="#3B82F6" fillOpacity="0.16" stroke="#3B82F6" strokeWidth="2" />
                  <text x="152" y="128" textAnchor="middle" fill="#93C5FD" fontSize="13" fontWeight="700">
                    SDE (89)
                  </text>
                  <text x="152" y="146" textAnchor="middle" fill="#94A3B8" fontSize="10">
                    Core Eng & Infra
                  </text>
                  <text x="152" y="164" textAnchor="middle" fill="#E2E8F0" fontSize="11" fontWeight="600">
                    {evaluation.wingMetrics.sde.weightedProgress}%
                  </text>
                </g>

                {/* Circle 2: AI Solutionist (Top Right) */}
                <g className="cursor-pointer" onClick={() => onNavigate('/wing/ai')}>
                  <circle cx="380" cy="170" r="132" fill="#8B5CF6" fillOpacity="0.16" stroke="#8B5CF6" strokeWidth="2" />
                  <text x="448" y="128" textAnchor="middle" fill="#C4B5FD" fontSize="13" fontWeight="700">
                    AI SOLUTIONIST (169)
                  </text>
                  <text x="448" y="146" textAnchor="middle" fill="#94A3B8" fontSize="10">
                    LLMs, RAG, Agents & MCP
                  </text>
                  <text x="448" y="164" textAnchor="middle" fill="#E2E8F0" fontSize="11" fontWeight="600">
                    {evaluation.wingMetrics.ai.weightedProgress}%
                  </text>
                </g>

                {/* Circle 3: Customer-Facing Partner (Bottom) */}
                <g className="cursor-pointer" onClick={() => onNavigate('/wing/customer')}>
                  <circle cx="300" cy="295" r="132" fill="#D99B52" fillOpacity="0.15" stroke="#D99B52" strokeWidth="2" />
                  <text x="300" y="366" textAnchor="middle" fill="#FCD34D" fontSize="13" fontWeight="700">
                    CUSTOMER-FACING PARTNER (55)
                  </text>
                  <text x="300" y="384" textAnchor="middle" fill="#94A3B8" fontSize="10">
                    Discovery, Scoping, Delivery & Ownership
                  </text>
                  <text x="300" y="402" textAnchor="middle" fill="#E2E8F0" fontSize="11" fontWeight="600">
                    {evaluation.wingMetrics.customer.weightedProgress}%
                  </text>
                </g>

                {/* Overlap 1: AI Systems & MLOps (Top Center) */}
                <g className="cursor-pointer" onClick={() => onNavigate('/wing/mlops')}>
                  <rect x="252" y="102" width="96" height="44" rx="8" fill="#0B131E" stroke="#06B6D4" strokeWidth="1.5" />
                  <text x="300" y="120" textAnchor="middle" fill="#67E8F9" fontSize="10" fontWeight="700">
                    AI & MLOPS (23)
                  </text>
                  <text x="300" y="135" textAnchor="middle" fill="#CBD5E1" fontSize="10">
                    {evaluation.wingMetrics.mlops.weightedProgress}%
                  </text>
                </g>

                {/* Overlap 2: Solutions Architecture (Mid Left) */}
                <g className="cursor-pointer" onClick={() => onNavigate('/wing/architecture')}>
                  <rect x="164" y="238" width="106" height="44" rx="8" fill="#0B131E" stroke="#6366F1" strokeWidth="1.5" />
                  <text x="217" y="256" textAnchor="middle" fill="#A5B4FC" fontSize="10" fontWeight="700">
                    SOLUTIONS ARCH (20)
                  </text>
                  <text x="217" y="271" textAnchor="middle" fill="#CBD5E1" fontSize="10">
                    {evaluation.wingMetrics.architecture.weightedProgress}%
                  </text>
                </g>

                {/* Overlap 3: AI Consulting (Mid Right) */}
                <g className="cursor-pointer" onClick={() => onNavigate('/wing/consulting')}>
                  <rect x="330" y="238" width="106" height="44" rx="8" fill="#0B131E" stroke="#10B981" strokeWidth="1.5" />
                  <text x="383" y="256" textAnchor="middle" fill="#6EE7B7" fontSize="10" fontWeight="700">
                    AI CONSULTING (15)
                  </text>
                  <text x="383" y="271" textAnchor="middle" fill="#CBD5E1" fontSize="10">
                    {evaluation.wingMetrics.consulting.weightedProgress}%
                  </text>
                </g>

                {/* Center Convergence: FDE */}
                <g className="cursor-pointer" onClick={() => onNavigate('/readiness')}>
                  <circle cx="300" cy="212" r="44" fill="#0F172A" stroke="#F8FAFC" strokeWidth="2" />
                  <text x="300" y="206" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="800">
                    FDE
                  </text>
                  <text x="300" y="221" textAnchor="middle" fill="#93C5FD" fontSize="9">
                    {evaluation.readinessPassedCount}/20 READY
                  </text>
                </g>
              </svg>
            </div>

            {/* 6-Stage End-to-End Delivery Lifecycle */}
            <div className="arch-panel-solid rounded-2xl p-5 lg:col-span-2">
              <div className="font-mono text-[10px] uppercase tracking-widest text-blue-400">
                END-TO-END FDE DELIVERY LIFECYCLE
              </div>
              <h2 className="mt-1 font-display text-lg font-bold text-white">
                Discover → Build → Pilot → Own & Handoff
              </h2>
              <div className="mt-4 space-y-2.5">
                {FDE_DELIVERY_LIFECYCLE.map((st) => (
                  <div key={st.stage} className="rounded-xl border border-white/10 bg-[#0e131b] p-3">
                    <div className="flex items-center justify-between">
                      <span className="font-display text-xs font-bold text-white">
                        {st.stage}. {st.name}
                      </span>
                      <div className="flex gap-1">
                        {st.primaryWings.map((wid) => (
                          <span
                            key={wid}
                            className="h-2 w-2 rounded-full"
                            title={WINGS_BY_ID[wid].name}
                            style={{ backgroundColor: WINGS_BY_ID[wid].accentHex }}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-400">{st.summary}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Role Comparison Table (PDF Pages 6-7) */}
          <div className="arch-panel-solid overflow-hidden rounded-2xl">
            <div className="border-b border-white/10 px-5 py-4">
              <h2 className="font-display text-lg font-bold text-white">
                How Forward Deployed Engineer Differs From Adjacent Roles
              </h2>
              <p className="text-xs text-slate-400">
                50–60% hands-on production engineering + 40–50% architecture, scoping & embedded client delivery.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/10 bg-white/[0.03] font-mono text-[10px] uppercase text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Dimension</th>
                    <th className="bg-blue-500/10 px-4 py-3 text-blue-300">FDE</th>
                    <th className="px-4 py-3">SDE</th>
                    <th className="px-4 py-3">ML Engineer</th>
                    <th className="px-4 py-3">AI Engineer</th>
                    <th className="px-4 py-3">Solutions Architect</th>
                    <th className="px-4 py-3">Tech Consultant</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {ROLE_COMPARISON_MATRIX.map((row) => (
                    <tr key={row.dimension} className="hover:bg-white/[0.02]">
                      <td className="px-4 py-3 font-semibold text-white">{row.dimension}</td>
                      <td className="bg-blue-500/[0.06] px-4 py-3 font-semibold text-blue-200">{row.fde}</td>
                      <td className="px-4 py-3 text-slate-300">{row.sde}</td>
                      <td className="px-4 py-3 text-slate-300">{row.mlEngineer}</td>
                      <td className="px-4 py-3 text-slate-300">{row.aiEngineer}</td>
                      <td className="px-4 py-3 text-slate-300">{row.solutionsArchitect}</td>
                      <td className="px-4 py-3 text-slate-300">{row.techConsultant}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: 5 Master Learning Dependency Chains */}
      {tab === 'tracks' && (
        <div className="space-y-4">
          {MASTER_LEARNING_TRACKS.map((track) => {
            const wing = WINGS_BY_ID[track.wingId];
            return (
              <div key={track.id} className="arch-panel-solid rounded-2xl p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: wing.accentHex }} />
                    <h3 className="font-display text-base font-bold text-white">{track.name}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate(`/wing/${track.wingId}`)}
                    className="flex items-center gap-1 text-xs font-medium text-blue-400 hover:underline"
                  >
                    Open {wing.shortName} Wing <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {track.steps.map((step, i) => (
                    <React.Fragment key={step}>
                      <span className="rounded-lg border border-white/10 bg-[#0e131b] px-3 py-1.5 text-xs text-slate-200">
                        <span className="mr-1.5 font-mono text-[10px] text-slate-500">{i + 1}.</span>
                        {step}
                      </span>
                      {i < track.steps.length - 1 && (
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-600" />
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 3: 12-Framework Agentic Comparison Matrix (Tab 03B) */}
      {tab === 'frameworks' && (
        <div className="arch-panel-solid overflow-hidden rounded-2xl">
          <div className="border-b border-white/10 px-5 py-4">
            <h2 className="font-display text-lg font-bold text-white">
              Agentic AI Frameworks Side-by-Side Matrix (12 Frameworks)
            </h2>
            <p className="text-xs text-slate-400">
              Exact framework verdicts, MCP/A2A support, and enterprise watch-outs from PDF Tab 03B.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/10 bg-white/[0.03] font-mono text-[10px] uppercase text-slate-400">
                <tr>
                  <th className="px-4 py-3">Framework</th>
                  <th className="px-4 py-3">Architecture</th>
                  <th className="px-4 py-3">Key Strengths</th>
                  <th className="px-4 py-3">Limitations / Watch-Outs</th>
                  <th className="px-4 py-3">Best Use Case</th>
                  <th className="px-4 py-3">MCP / A2A</th>
                  <th className="px-4 py-3">Verdict</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {AGENT_FRAMEWORKS_MATRIX.map((fw) => (
                  <tr key={fw.name} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-3 font-semibold text-white">{fw.name}</td>
                    <td className="px-4 py-3 text-slate-300">{fw.architecture}</td>
                    <td className="px-4 py-3 text-slate-300">{fw.keyStrengths}</td>
                    <td className="px-4 py-3 text-amber-200/80">{fw.limitations}</td>
                    <td className="px-4 py-3 text-slate-300">{fw.bestUseCase}</td>
                    <td className="px-4 py-3 font-mono text-[11px] text-cyan-300">{fw.mcpA2aSupport}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold ${
                          fw.priority === 'Must Learn'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : fw.priority === 'Should Learn'
                              ? 'bg-blue-500/15 text-blue-300'
                              : 'bg-slate-700/50 text-slate-300'
                        }`}
                      >
                        {fw.verdict}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: Tools & Technologies Reference Library (64 Tools) */}
      {tab === 'tools' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {(['ALL', 'Established', 'Emerging', 'Deprecated'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setToolFilter(m)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                    toolFilter === m
                      ? 'bg-blue-600 text-white'
                      : 'border border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.08]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
              <input
                type="text"
                value={toolSearch}
                onChange={(e) => setToolSearch(e.target.value)}
                placeholder="Search 64 tools..."
                className="w-full rounded-xl border border-white/10 bg-[#121721] py-2 pl-9 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-blue-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {filteredTools.map((t) => (
              <div
                key={t.id}
                className={`rounded-xl border p-4 ${
                  t.maturity === 'Deprecated'
                    ? 'border-rose-500/35 bg-rose-500/[0.06]'
                    : 'border-white/10 bg-[#141922]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <Wrench className="h-3.5 w-3.5 text-slate-400" />
                      <h3 className="text-sm font-semibold text-white">{t.name}</h3>
                    </div>
                    <div className="mt-0.5 font-mono text-[10px] text-slate-400">
                      {t.category} · {WINGS_BY_ID[t.wingId].shortName}
                    </div>
                  </div>
                  <span
                    className={`rounded px-2 py-0.5 font-mono text-[10px] font-semibold ${
                      t.maturity === 'Established'
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : t.maturity === 'Emerging'
                          ? 'bg-violet-500/15 text-violet-300'
                          : 'bg-rose-500/20 text-rose-300'
                    }`}
                  >
                    {t.maturity}
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-300">{t.purpose}</p>
                <div className="mt-2 flex items-center justify-between border-t border-white/[0.06] pt-2">
                  <span className="flex items-center gap-1 text-[11px] text-slate-400">
                    {t.maturity === 'Deprecated' && <AlertTriangle className="h-3 w-3 text-rose-400" />}
                    {t.note}
                  </span>
                  <a
                    href={t.officialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="ml-2 shrink-0 text-blue-400 hover:text-blue-300"
                    title="Official link"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: Authoritative Ranked Learning Resources (64 Resources across 7 Tiers) */}
      {tab === 'resources' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setResTier('ALL')}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                  resTier === 'ALL'
                    ? 'bg-blue-600 text-white'
                    : 'border border-white/10 bg-white/[0.03] text-slate-300'
                }`}
              >
                All 7 Tiers
              </button>
              {[1, 2, 3, 4, 5, 6, 7].map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setResTier(tier)}
                  className={`rounded-lg px-2.5 py-1.5 font-mono text-xs ${
                    resTier === tier
                      ? 'bg-blue-600 text-white'
                      : 'border border-white/10 bg-white/[0.03] text-slate-300'
                  }`}
                >
                  T{tier}
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
              <input
                type="text"
                value={resSearch}
                onChange={(e) => setResSearch(e.target.value)}
                placeholder="Search 64 resources..."
                className="w-full rounded-xl border border-white/10 bg-[#121721] py-2 pl-9 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-blue-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {filteredResources.map((r) => (
              <div key={r.id} className="arch-panel-solid flex flex-col justify-between rounded-xl p-4">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <BookOpen className="h-4 w-4 shrink-0 text-blue-400" />
                      <h3 className="text-sm font-semibold text-white">{r.name}</h3>
                    </div>
                    <span className="shrink-0 rounded bg-white/5 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                      Tier {r.tier} · {r.cost}
                    </span>
                  </div>
                  <div className="mt-1 font-mono text-[10px] text-slate-400">
                    {r.provider} · {r.resourceType} · {r.relatedTopic}
                  </div>
                  <p className="mt-2 text-xs text-slate-300">{r.whatToLearn}</p>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-2.5">
                  <span className="flex items-center gap-1.5 font-mono text-[10px] text-slate-400">
                    <Layers className="h-3 w-3" /> {WINGS_BY_ID[r.wingId].shortName} · {r.difficulty}
                  </span>
                  <a
                    href={r.officialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-400 hover:underline"
                  >
                    Open Source <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  FileText,
  GraduationCap,
  PlayCircle,
  Search,
  ShieldAlert,
  ShieldCheck,
  Youtube,
} from 'lucide-react';
import {
  ALL_COURSES,
  ALL_DOCS,
  ALL_VIDEOS,
  MODULES_BY_ID,
  deriveYouTubeEmbedUrl,
} from '@/data/seeds/seedLoader';
import { useCareerStore } from '@/store/useCareerStore';
import {
  LEARNING_STAGE_LABELS,
  PILLAR_LABELS,
  type PillarId,
} from '@/types/learning';

interface WatchReadLibraryPageProps {
  onNavigate: (path: string) => void;
}

type ResourceTab = 'all' | 'videos' | 'docs' | 'courses';

export const WatchReadLibraryPage: React.FC<WatchReadLibraryPageProps> = ({ onNavigate }) => {
  const { state, toggleResourceProgress } = useCareerStore();
  const [tab, setTab] = useState<ResourceTab>('all');
  const [pillar, setPillar] = useState<'ALL' | PillarId>('ALL');
  const [completionFilter, setCompletionFilter] = useState<'all' | 'remaining' | 'done'>('all');
  const [search, setSearch] = useState('');
  const [activeEmbedKey, setActiveEmbedKey] = useState<string | null>(null);
  const [pageLimit, setPageLimit] = useState(40);

  const isDone = (moduleId: string, type: 'video' | 'doc' | 'course', id: string) =>
    Boolean(state.mastery.resourceProgress[`${moduleId}:${type}:${id}`]?.completed);

  // Deduplicate by URL+moduleId while preserving per-module tracking
  const items = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list: Array<{
      key: string;
      kind: 'video' | 'doc' | 'course';
      id: string;
      moduleId: string;
      pillar: PillarId;
      title: string;
      org: string;
      url: string;
      stageLabel: string;
      pricing: string;
      verified: boolean;
      lastCheckedAt: string | null;
      isMandatory: boolean;
      summary: string;
      embedUrl: string | null;
      completed: boolean;
    }> = [];

    if (tab === 'all' || tab === 'videos') {
      for (const v of ALL_VIDEOS) {
        const mod = MODULES_BY_ID[v.moduleId];
        if (!mod) continue;
        if (pillar !== 'ALL' && mod.pillar !== pillar) continue;
        const completed = isDone(v.moduleId, 'video', v.id);
        if (completionFilter === 'done' && !completed) continue;
        if (completionFilter === 'remaining' && completed) continue;
        if (q) {
          const hay = `${v.title} ${v.instructorOrOrg} ${v.moduleId} ${mod.skillName}`.toLowerCase();
          if (!hay.includes(q)) continue;
        }
        list.push({
          key: `v-${v.id}`,
          kind: 'video',
          id: v.id,
          moduleId: v.moduleId,
          pillar: mod.pillar,
          title: v.title,
          org: v.instructorOrOrg,
          url: v.url,
          stageLabel: LEARNING_STAGE_LABELS[v.stage],
          pricing: v.pricing,
          verified: v.verification?.verified === true,
          lastCheckedAt: v.verification?.lastCheckedAt || null,
          isMandatory: v.isMandatory,
          summary: v.whyRecommended,
          embedUrl: v.embeddableUrl || deriveYouTubeEmbedUrl(v.url),
          completed,
        });
      }
    }

    if (tab === 'all' || tab === 'docs') {
      for (const d of ALL_DOCS) {
        const mod = MODULES_BY_ID[d.moduleId];
        if (!mod) continue;
        if (pillar !== 'ALL' && mod.pillar !== pillar) continue;
        const completed = isDone(d.moduleId, 'doc', d.id);
        if (completionFilter === 'done' && !completed) continue;
        if (completionFilter === 'remaining' && completed) continue;
        if (q) {
          const hay = `${d.title} ${d.authorOrOrg} ${d.moduleId} ${mod.skillName}`.toLowerCase();
          if (!hay.includes(q)) continue;
        }
        list.push({
          key: `d-${d.id}`,
          kind: 'doc',
          id: d.id,
          moduleId: d.moduleId,
          pillar: mod.pillar,
          title: d.title,
          org: d.authorOrOrg,
          url: d.url,
          stageLabel: LEARNING_STAGE_LABELS[d.stage],
          pricing: d.pricing,
          verified: d.verification?.verified === true,
          lastCheckedAt: d.verification?.lastCheckedAt || null,
          isMandatory: d.isMandatory,
          summary: d.expectedOutcome,
          embedUrl: null,
          completed,
        });
      }
    }

    if (tab === 'all' || tab === 'courses') {
      for (const c of ALL_COURSES) {
        const primaryModId = c.moduleIds[0] || 'SDE-A01';
        const mod = MODULES_BY_ID[primaryModId];
        const pId: PillarId = mod?.pillar || 'sde';
        if (pillar !== 'ALL' && pId !== pillar) continue;
        const completed = isDone(primaryModId, 'course', c.id);
        if (completionFilter === 'done' && !completed) continue;
        if (completionFilter === 'remaining' && completed) continue;
        if (q) {
          const hay = `${c.title} ${c.provider} ${c.instructor} ${c.moduleIds.join(' ')}`.toLowerCase();
          if (!hay.includes(q)) continue;
        }
        list.push({
          key: `c-${c.id}`,
          kind: 'course',
          id: c.id,
          moduleId: primaryModId,
          pillar: pId,
          title: c.title,
          org: `${c.provider} · ${c.instructor}`,
          url: c.url,
          stageLabel: `Course (${c.moduleIds.length} modules)`,
          pricing: c.pricing,
          verified: c.verification?.verified === true,
          lastCheckedAt: c.verification?.lastCheckedAt || null,
          isMandatory: false,
          summary: `Covers modules: ${c.moduleIds.join(', ')}`,
          embedUrl: null,
          completed,
        });
      }
    }

    return list;
  }, [tab, pillar, completionFilter, search, state.mastery.resourceProgress]);

  const videosDone = Object.values(state.mastery.resourceProgress).filter(
    (r) => r.resourceType === 'video' && r.completed
  ).length;
  const docsDone = Object.values(state.mastery.resourceProgress).filter(
    (r) => r.resourceType === 'doc' && r.completed
  ).length;

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-5 sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-widest text-blue-400">
            VERIFIED MEDIA &amp; DOCUMENTATION DIRECTORY
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-white">
            Watch &amp; Read Library
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-slate-400">
            Every live-verified YouTube lecture, official documentation portal, handbook, and structured course mapped across all 371 skills. Bot-blocked links are transparently labeled &ldquo;Unverified — Optional&rdquo;.
          </p>
        </div>

        <div className="flex gap-3 font-mono text-xs">
          <div className="arch-panel-solid rounded-xl px-4 py-2 text-center">
            <div className="text-[10px] text-slate-400">VIDEOS WATCHED</div>
            <div className="text-base font-bold text-blue-300">
              {videosDone}/{ALL_VIDEOS.length}
            </div>
          </div>
          <div className="arch-panel-solid rounded-xl px-4 py-2 text-center">
            <div className="text-[10px] text-slate-400">DOCS READ</div>
            <div className="text-base font-bold text-emerald-300">
              {docsDone}/{ALL_DOCS.length}
            </div>
          </div>
        </div>
      </div>

      {/* Resource Type Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'all', label: `All (${ALL_VIDEOS.length + ALL_DOCS.length + ALL_COURSES.length})`, icon: BookOpen },
          { id: 'videos', label: `Videos (${ALL_VIDEOS.length})`, icon: PlayCircle },
          { id: 'docs', label: `Docs & Books (${ALL_DOCS.length})`, icon: FileText },
          { id: 'courses', label: `Structured Courses (${ALL_COURSES.length})`, icon: GraduationCap },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id as ResourceTab);
                setPageLimit(40);
              }}
              className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                tab === t.id
                  ? 'bg-blue-600 text-white'
                  : 'border border-white/10 bg-[#141922] text-slate-300 hover:bg-white/10'
              }`}
            >
              <Icon className="h-3.5 w-3.5" /> {t.label}
            </button>
          );
        })}
      </div>

      {/* Search & Filters */}
      <section className="arch-panel-solid grid gap-3 rounded-2xl p-4 md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, instructor, publisher, or skill code..."
            className="w-full rounded-xl border border-white/10 bg-[#0d1118] py-2 pl-9 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-blue-400 focus:outline-none"
          />
        </div>

        <select
          value={pillar}
          onChange={(e) => setPillar(e.target.value as 'ALL' | PillarId)}
          className="rounded-xl border border-white/10 bg-[#0d1118] px-3 py-2 text-xs text-slate-200 md:col-span-4"
        >
          <option value="ALL">All 6 Pillars</option>
          {(Object.keys(PILLAR_LABELS) as PillarId[]).map((p) => (
            <option key={p} value={p}>
              {PILLAR_LABELS[p]}
            </option>
          ))}
        </select>

        <select
          value={completionFilter}
          onChange={(e) => setCompletionFilter(e.target.value as 'all' | 'remaining' | 'done')}
          className="rounded-xl border border-white/10 bg-[#0d1118] px-3 py-2 text-xs text-slate-200 md:col-span-3"
        >
          <option value="all">All Statuses</option>
          <option value="remaining">Remaining</option>
          <option value="done">Completed</option>
        </select>
      </section>

      <div className="font-mono text-[11px] text-slate-400">
        Showing {Math.min(pageLimit, items.length)} of {items.length} matching resources
      </div>

      {/* Resource List */}
      <div className="space-y-3">
        {items.slice(0, pageLimit).map((item) => {
          const embedOpen = activeEmbedKey === item.key;
          return (
            <div
              key={item.key}
              className={`arch-panel-solid rounded-2xl border p-4 transition ${
                item.completed ? 'border-emerald-500/40 bg-emerald-500/[0.04]' : 'border-white/10'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex-1 min-w-[260px] space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
                    <span
                      className={`rounded px-2 py-0.5 font-bold uppercase ${
                        item.kind === 'video'
                          ? 'bg-red-500/15 text-red-300'
                          : item.kind === 'doc'
                            ? 'bg-blue-500/15 text-blue-300'
                            : 'bg-violet-500/20 text-violet-200'
                      }`}
                    >
                      {item.kind}
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigate(`/learn/${item.moduleId}`)}
                      className="rounded bg-white/10 px-2 py-0.5 font-bold text-white hover:bg-blue-600"
                    >
                      {item.moduleId}
                    </button>
                    <span className="rounded bg-white/5 px-2 py-0.5 text-slate-300">
                      {item.stageLabel}
                    </span>
                    {item.verified ? (
                      <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-2 py-0.5 text-emerald-300">
                        <ShieldCheck className="h-3 w-3" /> Verified {item.lastCheckedAt || ''}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded bg-amber-500/15 px-2 py-0.5 text-amber-300">
                        <ShieldAlert className="h-3 w-3" /> Unverified — Optional
                      </span>
                    )}
                  </div>

                  <h3 className="font-display text-sm font-bold text-white">{item.title}</h3>
                  <div className="text-xs text-slate-400">
                    {item.org} · {MODULES_BY_ID[item.moduleId]?.skillName}
                  </div>
                  <p className="text-xs text-slate-300">{item.summary}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {item.embedUrl && (
                    <button
                      type="button"
                      onClick={() => setActiveEmbedKey(embedOpen ? null : item.key)}
                      className="inline-flex items-center gap-1 rounded-xl border border-red-500/40 bg-red-600/20 px-3 py-1.5 text-xs font-semibold text-red-200 hover:bg-red-600/30"
                    >
                      <Youtube className="h-3.5 w-3.5" /> {embedOpen ? 'Hide' : 'Watch'}
                    </button>
                  )}
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-blue-300 hover:bg-white/10"
                  >
                    Open <ExternalLink className="h-3 w-3" />
                  </a>
                  <button
                    type="button"
                    onClick={() => toggleResourceProgress(item.moduleId, item.kind, item.id, 25)}
                    className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold ${
                      item.completed
                        ? 'bg-emerald-600 text-white'
                        : 'bg-blue-600 text-white hover:bg-blue-500'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {item.completed ? 'Done' : 'Mark Done'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate(`/learn/${item.moduleId}`)}
                    className="inline-flex items-center gap-1 rounded-xl border border-white/10 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-white/10"
                    title="Open 8-Tab Mastery Studio"
                  >
                    Studio <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </div>

              {embedOpen && item.embedUrl && (
                <div className="mt-3 overflow-hidden rounded-xl border border-white/15 bg-black">
                  <div className="aspect-video w-full max-w-3xl mx-auto">
                    <iframe
                      src={item.embedUrl}
                      title={item.title}
                      className="h-full w-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {items.length > pageLimit && (
        <div className="text-center">
          <button
            type="button"
            onClick={() => setPageLimit((p) => p + 40)}
            className="rounded-xl border border-white/15 bg-[#141922] px-5 py-2.5 text-xs font-semibold text-slate-200 hover:bg-white/10"
          >
            Load More ({items.length - pageLimit} remaining)
          </button>
        </div>
      )}
    </div>
  );
};

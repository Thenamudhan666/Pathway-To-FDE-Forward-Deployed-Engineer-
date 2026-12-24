import type {
  BatchSeedPayload,
  CodingProblem,
  CodingProblemSet,
  Course,
  DocResource,
  LearningModule,
  PillarId,
  PopulationManifest,
  PracticalAssignment,
  VideoResource,
} from '@/types/learning';

// Eagerly import all populated batch seed JSON files (batch-02a.json .. batch-10d.json)
const batchFiles = import.meta.glob<{ default: BatchSeedPayload }>('./batch-*.json', {
  eager: true,
});

export function extractYouTubeVideoId(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes('youtu.be')) {
      const id = parsed.pathname.replace(/^\//, '').split('/')[0];
      return id && id.length >= 8 ? id : null;
    }
    if (parsed.hostname.includes('youtube.com')) {
      const v = parsed.searchParams.get('v');
      if (v && v.length >= 8) return v;
      const m = /\/embed\/([a-zA-Z0-9_-]{8,})/.exec(parsed.pathname);
      if (m) return m[1];
    }
  } catch {
    return null;
  }
  return null;
}

export function deriveYouTubeEmbedUrl(url: string): string | null {
  const id = extractYouTubeVideoId(url);
  return id ? `https://www.youtube-nocookie.com/embed/${id}?rel=0` : null;
}

// Enforce runtime safety invariant: unverified external resources can NEVER be mandatory
function enforceVideoSafety(v: VideoResource): VideoResource {
  const verified = v.verification?.verified === true;
  return {
    ...v,
    isMandatory: verified ? v.isMandatory : false,
    embeddableUrl: v.platform === 'youtube' ? deriveYouTubeEmbedUrl(v.url) : null,
  };
}

function enforceDocSafety(d: DocResource): DocResource {
  const verified = d.verification?.verified === true;
  return {
    ...d,
    isMandatory: verified ? d.isMandatory : false,
  };
}

function enforceProblemSafety(p: CodingProblem): CodingProblem {
  if (p.source === 'custom_original') {
    return { ...p, url: null };
  }
  return p;
}

const modulesMap = new Map<string, LearningModule>();
const allVideos: VideoResource[] = [];
const allDocs: DocResource[] = [];
const allCourses: Course[] = [];
const allProblemSets: CodingProblemSet[] = [];
const allProblems: CodingProblem[] = [];
const allAssignments: PracticalAssignment[] = [];

const sortedEntries = Object.entries(batchFiles).sort(([a], [b]) => a.localeCompare(b));

for (const [filePath, mod] of sortedEntries) {
  if (filePath.includes('batch-01-skeleton')) continue;
  const payload = mod.default;
  if (!payload) continue;

  for (const m of payload.modules || []) {
    modulesMap.set(m.id, m);
  }
  for (const v of payload.videos || []) {
    allVideos.push(enforceVideoSafety(v));
  }
  for (const d of payload.docs || []) {
    allDocs.push(enforceDocSafety(d));
  }
  for (const c of payload.courses || []) {
    allCourses.push(c);
  }
  for (const ps of payload.problemSets || []) {
    allProblemSets.push(ps);
  }
  for (const p of payload.problems || []) {
    allProblems.push(enforceProblemSafety(p));
  }
  for (const a of payload.assignments || []) {
    allAssignments.push(a);
  }
}

export const ALL_MODULES: LearningModule[] = Array.from(modulesMap.values());
export const MODULES_BY_ID: Record<string, LearningModule> = Object.fromEntries(
  ALL_MODULES.map((m) => [m.id, m])
);

export const ALL_VIDEOS: VideoResource[] = allVideos;
export const ALL_DOCS: DocResource[] = allDocs;
export const ALL_COURSES: Course[] = allCourses;
export const ALL_PROBLEM_SETS: CodingProblemSet[] = allProblemSets;
export const ALL_PROBLEMS: CodingProblem[] = allProblems;
export const ALL_ASSIGNMENTS: PracticalAssignment[] = allAssignments;

export const VIDEOS_BY_MODULE: Record<string, VideoResource[]> = {};
for (const v of ALL_VIDEOS) {
  (VIDEOS_BY_MODULE[v.moduleId] ||= []).push(v);
}

export const DOCS_BY_MODULE: Record<string, DocResource[]> = {};
for (const d of ALL_DOCS) {
  (DOCS_BY_MODULE[d.moduleId] ||= []).push(d);
}

export const COURSES_BY_MODULE: Record<string, Course[]> = {};
for (const c of ALL_COURSES) {
  for (const mid of c.moduleIds) {
    (COURSES_BY_MODULE[mid] ||= []).push(c);
  }
}

export const PROBLEM_SETS_BY_MODULE: Record<string, CodingProblemSet[]> = {};
for (const ps of ALL_PROBLEM_SETS) {
  (PROBLEM_SETS_BY_MODULE[ps.moduleId] ||= []).push(ps);
}

export const PROBLEMS_BY_MODULE: Record<string, CodingProblem[]> = {};
for (const p of ALL_PROBLEMS) {
  (PROBLEMS_BY_MODULE[p.moduleId] ||= []).push(p);
}

export const ASSIGNMENTS_BY_MODULE: Record<string, PracticalAssignment[]> = {};
for (const a of ALL_ASSIGNMENTS) {
  (ASSIGNMENTS_BY_MODULE[a.moduleId] ||= []).push(a);
}

export function computePopulationManifest(): PopulationManifest {
  const pillars: PopulationManifest['pillars'] = {
    sde: { total: 0, populated_verified: 0, draft_unverified: 0, unpopulated: 0, batches: [2, 3, 4] },
    ai_solutionist: {
      total: 0,
      populated_verified: 0,
      draft_unverified: 0,
      unpopulated: 0,
      batches: [5, 6, 7, 8],
    },
    customer_facing: {
      total: 0,
      populated_verified: 0,
      draft_unverified: 0,
      unpopulated: 0,
      batches: [9],
    },
    ai_systems_mlops: {
      total: 0,
      populated_verified: 0,
      draft_unverified: 0,
      unpopulated: 0,
      batches: [10],
    },
    solutions_architecture: {
      total: 0,
      populated_verified: 0,
      draft_unverified: 0,
      unpopulated: 0,
      batches: [10],
    },
    ai_consulting: {
      total: 0,
      populated_verified: 0,
      draft_unverified: 0,
      unpopulated: 0,
      batches: [10],
    },
  };

  let verified = 0;
  let draft = 0;
  let unpop = 0;

  for (const m of ALL_MODULES) {
    const p = pillars[m.pillar as PillarId];
    if (!p) continue;
    p.total++;
    if (m.populationState === 'populated_verified') {
      p.populated_verified++;
      verified++;
    } else if (m.populationState === 'draft_unverified') {
      p.draft_unverified++;
      draft++;
    } else {
      p.unpopulated++;
      unpop++;
    }
  }

  return {
    schemaVersion: '1.0.0',
    sourceDocument: 'AI Career Workshops Evaluation.pdf',
    lastUpdated: new Date().toISOString().slice(0, 10),
    totals: {
      skills: ALL_MODULES.length,
      projects: 37,
      readinessCompetencies: 20,
      populated_verified: verified,
      draft_unverified: draft,
      unpopulated: unpop,
    },
    pillars,
    batches: [],
  };
}

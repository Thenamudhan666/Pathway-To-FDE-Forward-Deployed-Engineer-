import fs from 'node:fs';
import path from 'node:path';

const QUEUE_PATH = path.resolve('scripts/batch-queue.json');
const SEEDS_DIR = path.resolve('src/data/seeds');
const PLACEHOLDER_RE = /\b(todo|tbd|placeholder|lorem ipsum|coming soon|example\.com)\b/i;

const CONCEPT_KEYS = [
  'fundamentals',
  'internals',
  'terminology',
  'patterns',
  'advanced',
  'productionConsiderations',
  'commonMistakes',
  'realWorldApplications',
];

const VALID_STAGES = new Set([
  'introduction',
  'fundamentals',
  'core_concepts',
  'intermediate_concepts',
  'advanced_concepts',
  'production_implementation',
  'official_documentation',
  'revision',
]);

interface QueueEntry {
  file: string;
  pillar: string;
  status: string;
  skillIds: string[];
}

const queue: { totalSkills: number; batches: QueueEntry[] } = JSON.parse(
  fs.readFileSync(QUEUE_PATH, 'utf8')
);
const targetFile = process.argv[2];
const entries = targetFile
  ? queue.batches.filter((b) => b.file === targetFile)
  : queue.batches.filter((b) => b.status === 'complete' || b.status === 'ready_to_ingest');

if (entries.length === 0) {
  console.error(targetFile ? `Batch not found in queue: ${targetFile}` : 'No completed batches to check.');
  process.exit(1);
}

const errors: string[] = [];

// Verify queue itself has 371 unique IDs
const allQueueIds = queue.batches.flatMap((b) => b.skillIds);
if (new Set(allQueueIds).size !== queue.totalSkills || allQueueIds.length !== queue.totalSkills) {
  errors.push(
    `Queue integrity failed: expected ${queue.totalSkills} unique IDs, got ${allQueueIds.length} (${new Set(allQueueIds).size} unique).`
  );
}

for (const entry of entries) {
  const filePath = path.join(SEEDS_DIR, entry.file);
  if (!fs.existsSync(filePath)) {
    errors.push(`[${entry.file}] File missing at ${filePath}`);
    continue;
  }

  const raw = fs.readFileSync(filePath, 'utf8');
  if (PLACEHOLDER_RE.test(raw)) {
    errors.push(`[${entry.file}] Contains placeholder text (TODO/TBD/example.com).`);
  }

  const data = JSON.parse(raw);
  const modules = data.modules ?? [];
  const videos = data.videos ?? [];
  const docs = data.docs ?? [];
  const courses = data.courses ?? [];
  const problems = data.problems ?? [];
  const assignments = data.assignments ?? [];

  // Duplicate ID check per collection
  const collections: Array<[string, Array<{ id?: string }>]> = [
    ['modules', modules],
    ['videos', videos],
    ['docs', docs],
    ['courses', courses],
    ['problems', problems],
    ['assignments', assignments],
  ];
  for (const [label, list] of collections) {
    const seen = new Set<string>();
    for (const item of list) {
      if (!item.id || seen.has(item.id)) {
        errors.push(`[${entry.file}] Duplicate or missing ID in ${label}: ${item.id}`);
      }
      if (item.id) seen.add(item.id);
    }
  }

  // Exact skill coverage
  const expected = new Set(entry.skillIds);
  const actual = new Set<string>(modules.map((m: { id: string }) => m.id));
  for (const id of expected) {
    if (!actual.has(id)) errors.push(`[${entry.file}] Missing module: ${id}`);
  }
  for (const id of actual) {
    if (!expected.has(id)) errors.push(`[${entry.file}] Unexpected module: ${id}`);
  }

  for (const m of modules) {
    for (const k of CONCEPT_KEYS) {
      if (!Array.isArray(m.concepts?.[k]) || m.concepts[k].length < 2) {
        errors.push(`[${entry.file}] ${m.id}: concepts.${k} needs at least 2 items.`);
      }
    }
    const mVideos = videos.filter((v: { moduleId: string }) => v.moduleId === m.id);
    const mDocs = docs.filter((d: { moduleId: string }) => d.moduleId === m.id);
    if (mVideos.length + mDocs.length < 2) {
      errors.push(`[${entry.file}] ${m.id}: needs at least 2 learning resources (videos+docs).`);
    }
    for (const v of mVideos) {
      if (!VALID_STAGES.has(v.stage)) {
        errors.push(`[${entry.file}] ${v.id}: invalid stage "${v.stage}".`);
      }
    }

    const mProbs = problems.filter((p: { moduleId: string }) => p.moduleId === m.id);
    if (m.category === 'coding_major') {
      const e = mProbs.filter((p: { difficulty: string }) => p.difficulty === 'easy').length;
      const md = mProbs.filter((p: { difficulty: string }) => p.difficulty === 'medium').length;
      const h = mProbs.filter((p: { difficulty: string }) => p.difficulty === 'hard').length;
      if (mProbs.length < 20 || e < 8 || md < 8 || h < 4) {
        errors.push(
          `[${entry.file}] ${m.id} (coding_major): requires >=20 problems (8E/8M/4H), got ${mProbs.length} (${e}E/${md}M/${h}H).`
        );
      }
    } else if (m.category === 'coding_minor' && mProbs.length < 5) {
      errors.push(
        `[${entry.file}] ${m.id} (coding_minor): requires >=5 problems, got ${mProbs.length}.`
      );
    }

    const mAsg = assignments.filter((a: { moduleId: string }) => a.moduleId === m.id);
    if (mAsg.length < 1) {
      errors.push(`[${entry.file}] ${m.id}: requires at least 1 practical assignment.`);
    }
    for (const a of mAsg) {
      if (!Array.isArray(a.acceptanceCriteria) || a.acceptanceCriteria.length === 0) {
        errors.push(`[${entry.file}] ${a.id}: missing acceptanceCriteria.`);
      }
      if (!Array.isArray(a.rubric) || a.rubric.length === 0) {
        errors.push(`[${entry.file}] ${a.id}: missing rubric.`);
      }
    }
  }

  for (const r of [...videos, ...docs, ...courses, ...problems]) {
    if (r.isMandatory === true && r.verification?.verified !== true) {
      errors.push(`[${entry.file}] ${r.id}: cannot be isMandatory=true while verification.verified is false.`);
    }
    if (r.source === 'custom_original' && r.url !== null) {
      errors.push(`[${entry.file}] ${r.id}: custom_original problem must have url=null.`);
    }
  }
}

if (errors.length > 0) {
  console.error(`FAILED with ${errors.length} error(s):\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log(`PASSED batch validation for ${entries.length} file(s).`);

import type { WingId } from './fde';

export type PillarId =
  | 'sde'
  | 'ai_solutionist'
  | 'customer_facing'
  | 'ai_systems_mlops'
  | 'solutions_architecture'
  | 'ai_consulting';

export type ModuleCategory =
  | 'coding_major' // default: 20 problems (8E / 8M / 4H)
  | 'coding_minor' // scaled problem set (5 problems: 2E / 2M / 1H)
  | 'ai_engineering' // notebooks, RAG/agent labs, evals
  | 'infrastructure' // deployed pipeline + monitoring evidence
  | 'non_coding' // discovery sims, SOWs, architecture diagrams
  | 'certification'; // practice exams + verified cert ID

export type PopulationState = 'unpopulated' | 'draft_unverified' | 'populated_verified';
export type Difficulty = 'beginner' | 'intermediate' | 'advanced';
export type ProblemDifficulty = 'easy' | 'medium' | 'hard';
export type PricingTier = 'free' | 'freemium' | 'paid';

export type LearningSequenceStage =
  | 'introduction'
  | 'fundamentals'
  | 'core_concepts'
  | 'intermediate_concepts'
  | 'advanced_concepts'
  | 'production_implementation'
  | 'official_documentation'
  | 'revision';

export const LEARNING_STAGE_ORDER: LearningSequenceStage[] = [
  'introduction',
  'fundamentals',
  'core_concepts',
  'intermediate_concepts',
  'advanced_concepts',
  'production_implementation',
  'official_documentation',
  'revision',
];

export const LEARNING_STAGE_LABELS: Record<LearningSequenceStage, string> = {
  introduction: '1. Introduction',
  fundamentals: '2. Fundamentals',
  core_concepts: '3. Core Concepts',
  intermediate_concepts: '4. Intermediate Concepts',
  advanced_concepts: '5. Advanced Concepts',
  production_implementation: '6. Production Implementation',
  official_documentation: '7. Official Documentation',
  revision: '8. Revision',
};

export interface VerificationMeta {
  verified: boolean;
  lastCheckedAt: string | null; // ISO date; null if never checked
  httpStatus?: number | null;
  notes?: string;
}

export interface CompletionGateRules {
  requireAllMandatoryResources: boolean;
  minConceptChecklistPct: number; // e.g. 100
  requiredProblemsTotal: number; // 20 for coding_major, 5 for coding_minor, 0 for non_coding/ai/inf
  requiredProblemsByDifficulty?: { easy: number; medium: number; hard: number };
  requireAssignmentLevelMin: 1 | 2 | 3 | 4 | 5;
  minAssessmentScorePct: number; // e.g. 80
  requireRevisionNotes: boolean;
  // Advanced module additions
  requireTests: boolean;
  requireTechnicalDocs: boolean;
  requireDeploymentEvidence: boolean;
  requireSimulationDeliverable: boolean;
  requireVerifiedCertId: boolean;
}

export interface ConceptChecklist {
  fundamentals: string[];
  internals: string[];
  terminology: string[];
  patterns: string[];
  advanced: string[];
  productionConsiderations: string[];
  commonMistakes: string[];
  realWorldApplications: string[];
}

export const CONCEPT_SECTION_KEYS: Array<keyof ConceptChecklist> = [
  'fundamentals',
  'internals',
  'terminology',
  'patterns',
  'advanced',
  'productionConsiderations',
  'commonMistakes',
  'realWorldApplications',
];

export const CONCEPT_SECTION_LABELS: Record<keyof ConceptChecklist, string> = {
  fundamentals: 'Fundamental Concepts',
  internals: 'Internal Working Mechanisms',
  terminology: 'Important Terminology',
  patterns: 'Common Implementation Patterns',
  advanced: 'Advanced Concepts',
  productionConsiderations: 'Production Considerations',
  commonMistakes: 'Common Mistakes',
  realWorldApplications: 'Real-World Applications',
};

// 1. Learning Modules (1 per PDF skill = 371 rows)
export interface LearningModule {
  id: string; // e.g. 'SDE-A01'
  pdfCode: string; // exact index/reference from PDF
  skillName: string;
  pillar: PillarId;
  domain: string;
  topic: string;
  priority?: 'Must Learn' | 'Should Learn' | 'Advanced Spec' | 'Optional/Emerging';
  category: ModuleCategory;
  difficulty: Difficulty;
  isAdvanced: boolean;
  populationState: PopulationState;
  prerequisites: string[]; // LearningModule IDs
  overview: {
    whyItMattersForFDE: string;
    realWorldUsage: string;
    expectedOutcome: string;
  };
  concepts: ConceptChecklist;
  gateRules: CompletionGateRules;
  buildingMilestoneId: string;
}

// 2. Video Resources
export interface VideoResource {
  id: string;
  moduleId: string;
  stage: LearningSequenceStage;
  orderIndex: number;
  isPrimary: boolean;
  isMandatory: boolean; // MUST be false if !verification.verified
  title: string;
  instructorOrOrg: string;
  platform: 'youtube' | 'coursera' | 'deeplearning_ai' | 'university' | 'vendor' | 'other';
  url: string;
  playlistUrl?: string;
  embeddableUrl?: string | null; // Derived dynamically from YouTube URL; never download/host video
  durationText: string | null; // null if unverified; never invent
  difficulty: Difficulty;
  language: string;
  pricing: PricingTier;
  topicsCovered: string[];
  chapters: Array<{ label: string; timestamp: string }>; // empty unless verified
  whyRecommended: string;
  takeaways: string[];
  verification: VerificationMeta;
}

// 3. Documentation & Reading Resources
export interface DocResource {
  id: string;
  moduleId: string;
  stage: LearningSequenceStage;
  orderIndex: number;
  isPrimary: boolean;
  isMandatory: boolean;
  title: string;
  authorOrOrg: string;
  resourceType:
    | 'official_docs'
    | 'api_ref'
    | 'guide'
    | 'handbook'
    | 'paper'
    | 'book'
    | 'university_notes';
  url: string;
  relevantSections: string[];
  priority: 'must_read' | 'recommended' | 'reference';
  pricing: PricingTier;
  expectedOutcome: string;
  verification: VerificationMeta;
}

// 4. Structured Courses
export interface Course {
  id: string;
  moduleIds: string[];
  title: string;
  provider: string;
  instructor: string;
  url: string;
  pricing: PricingTier;
  estimatedHours: number | null;
  difficulty: Difficulty;
  prerequisites: string[];
  offersCertificate: boolean;
  verification: VerificationMeta;
}

// 5. Resource Progress
export interface ResourceProgress {
  id: string;
  userId: string;
  moduleId: string;
  resourceType: 'video' | 'doc' | 'course' | 'concept';
  resourceId: string; // concept string key if resourceType === 'concept'
  completed: boolean;
  minutesSpent: number;
  completedAt: string | null;
}

// 6. Coding Problem Sets
export interface CodingProblemSet {
  id: string;
  moduleId: string;
  title: string;
  track: 'python' | 'dsa' | 'sql' | 'backend' | 'typescript' | 'ai_applied' | 'other';
  targetCount: number; // default 20 for coding_major
  distribution: { easy: number; medium: number; hard: number };
}

// 7. Individual Coding Problems
export interface CodingProblem {
  id: string;
  problemSetId: string;
  moduleId: string;
  orderIndex: number;
  title: string;
  summary: string;
  source:
    | 'hackerrank'
    | 'leetcode'
    | 'codesignal'
    | 'codewars'
    | 'exercism'
    | 'sqlbolt'
    | 'custom_original';
  url: string | null; // null for custom_original
  difficulty: ProblemDifficulty;
  conceptsTested: string[];
  skillsRequired: string[];
  estimatedMinutes: number;
  hints: string[];
  expectedTimeComplexity?: string;
  expectedSpaceComplexity?: string;
  requireComplexityExplanation: boolean;
  solutionExplanation: string; // locked in UI until attempts >= 1
  verification: VerificationMeta;
}

// 8. Problem Attempts
export interface ProblemAttempt {
  id: string;
  userId: string;
  problemId: string;
  moduleId: string;
  attemptNumber: number;
  status: 'attempted' | 'passed' | 'failed';
  timeTakenMinutes: number;
  userComplexityAnswer?: string;
  personalNotes: string;
  codeOrLink?: string;
  createdAt: string;
}

// 9. Practical Assignments (Levels 1-5)
export interface PracticalAssignment {
  id: string;
  moduleId: string;
  level: 1 | 2 | 3 | 4 | 5; // 1 Basic, 2 Impl, 3 Integration, 4 Prod, 5 Real-World
  title: string;
  description: string;
  requirements: string[];
  expectedOutput: string;
  constraints: string[];
  starterResources: Array<{ label: string; url: string; verification: VerificationMeta }>;
  acceptanceCriteria: string[];
  requiredEvidenceTypes: Array<
    'github_repo' | 'deployed_url' | 'screenshot' | 'document' | 'video_demo' | 'cert_id'
  >;
  rubric: Array<{ criterion: string; maxPoints: number; passingStandard: string }>;
}

// 10. Lab & Assignment Submissions
export interface LabSubmission {
  id: string;
  userId: string;
  assignmentId: string;
  moduleId: string;
  githubUrl?: string;
  deployedUrl?: string;
  documentUrl?: string;
  screenshotUrls: string[];
  notes: string;
  rubricScores: Record<string, number>;
  totalScorePct: number | null;
  status: 'draft' | 'submitted' | 'needs_revision' | 'passed';
  submittedAt: string;
}

// 11. Assessment Results (Quizzes, Evals, Role-Play Rubrics)
export interface AssessmentResult {
  id: string;
  userId: string;
  moduleId: string;
  assessmentType:
    | 'concept_quiz'
    | 'code_gate'
    | 'architecture_review'
    | 'client_simulation'
    | 'mock_exam';
  scorePct: number;
  passed: boolean;
  weakTags: string[];
  feedbackNotes: string;
  completedAt: string;
}

// 12. Revision Schedules (Spaced Repetition)
export interface RevisionSchedule {
  id: string;
  userId: string;
  moduleId: string;
  intervalStep: 0 | 1 | 2 | 3 | 4; // maps to [1, 3, 7, 14, 30] days
  intervalDays: number;
  nextDueAt: string;
  lastReviewedAt: string | null;
  consecutivePasses: number;
  status: 'scheduled' | 'due' | 'overdue' | 'mastered';
}

// 13. Weekly Learning Tasks (52-Week Plan)
export interface WeeklyLearningTask {
  id: string;
  weekNumber: number; // 1..52
  moduleId: string;
  taskType: 'watch' | 'read' | 'practice' | 'lab' | 'project' | 'assessment' | 'revision';
  title: string;
  targetEntityId: string;
  expectedHours: number;
  actualHours: number;
  isMandatory: boolean;
  completed: boolean;
  rolledOverFromWeek?: number; // preserves incomplete work without deleting
}

// 14. Weak Skill Records
export interface WeakSkillRecord {
  id: string;
  userId: string;
  moduleId: string;
  triggerReason:
    | 'repeated_failures'
    | 'slow_solving'
    | 'low_assessment'
    | 'missing_production_evidence'
    | 'failed_revision';
  severity: 'low' | 'medium' | 'high';
  recommendedAction: string;
  detectedAt: string;
  resolvedAt: string | null;
}

// 4 Self-Rating Verification Gates + 4 Mandatory Portfolio Builds (from PDF Pages 3-4)
export interface VerificationGateSubmission {
  gateId: string;
  submissionText: string;
  repoOrLink: string;
  selfChecklist: Record<string, boolean>;
  scorePct: number | null;
  status: 'not_started' | 'in_progress' | 'submitted' | 'passed';
  updatedAt: string;
}

// Persisted per-user Mastery Engine state (stored cleanly inside UserCareerState.mastery — ZERO fake completions)
export interface MasteryUserState {
  resourceProgress: Record<string, ResourceProgress>; // key: `${moduleId}:${resourceType}:${resourceId}`
  problemAttempts: ProblemAttempt[];
  labSubmissions: Record<string, LabSubmission>; // key: assignmentId
  assessmentResults: AssessmentResult[];
  revisionSchedules: Record<string, RevisionSchedule>; // key: moduleId
  weeklyTasks: WeeklyLearningTask[];
  weakSkills: WeakSkillRecord[];
  moduleNotes: Record<string, string>; // key: moduleId -> markdown revision notes
  verificationGates: Record<string, VerificationGateSubmission>; // key: gate-1..gate-4
}

export interface BatchSeedPayload {
  batchMeta?: {
    batchId: string;
    name: string;
    lastCheckedAt: string | null;
    moduleIds: string[];
  };
  modules: LearningModule[];
  videos: VideoResource[];
  docs: DocResource[];
  courses: Course[];
  problemSets: CodingProblemSet[];
  problems: CodingProblem[];
  assignments: PracticalAssignment[];
}

export interface PopulationManifest {
  schemaVersion: string;
  sourceDocument: string;
  lastUpdated: string;
  totals: {
    skills: number;
    projects: number;
    readinessCompetencies: number;
    populated_verified: number;
    draft_unverified: number;
    unpopulated: number;
  };
  pillars: Record<
    PillarId,
    {
      total: number;
      populated_verified: number;
      draft_unverified: number;
      unpopulated: number;
      batches: number[];
    }
  >;
  batches: Array<{ id: number; name: string; status: string }>;
}

// Deterministic mapping between PillarId (Batch 0 schema) and existing WingId (3D headquarters)
export const PILLAR_TO_WING: Record<PillarId, WingId> = {
  sde: 'sde',
  ai_solutionist: 'ai',
  customer_facing: 'customer',
  ai_systems_mlops: 'mlops',
  solutions_architecture: 'architecture',
  ai_consulting: 'consulting',
};

export const WING_TO_PILLAR: Record<WingId, PillarId> = {
  sde: 'sde',
  ai: 'ai_solutionist',
  customer: 'customer_facing',
  mlops: 'ai_systems_mlops',
  architecture: 'solutions_architecture',
  consulting: 'ai_consulting',
};

export const PILLAR_LABELS: Record<PillarId, string> = {
  sde: 'Software Development Engineering',
  ai_solutionist: 'AI Solutionist',
  customer_facing: 'Customer-Facing Partner',
  ai_systems_mlops: 'AI Systems & MLOps',
  solutions_architecture: 'Solutions Architecture',
  ai_consulting: 'AI Consulting',
};

// Bidirectional ID mapper between PDF codes ('SDE-A01', 'CFP-A01', 'MLO-01', 'ARCH-01', 'CON-01')
// and existing SkillDefinition IDs ('sde-a-01', 'cust-a-01', 'mlops-01', 'arch-01', 'cons-01')
export function pdfCodeToSkillId(code: string): string {
  const c = code.trim().toUpperCase();
  let m = /^SDE-([A-F])(\d{2})$/.exec(c);
  if (m) return `sde-${m[1].toLowerCase()}-${m[2]}`;
  m = /^AI-([A-J])(\d{2})$/.exec(c);
  if (m) return `ai-${m[1].toLowerCase()}-${m[2]}`;
  m = /^CFP-([A-F])(\d{2})$/.exec(c);
  if (m) return `cust-${m[1].toLowerCase()}-${m[2]}`;
  m = /^MLO-(\d{2})$/.exec(c);
  if (m) return `mlops-${m[1]}`;
  m = /^ARCH-(\d{2})$/.exec(c);
  if (m) return `arch-${m[1]}`;
  m = /^CON-(\d{2})$/.exec(c);
  if (m) return `cons-${m[1]}`;
  return code.toLowerCase();
}

export function skillIdToPdfCode(skillId: string): string {
  const s = skillId.trim().toLowerCase();
  let m = /^sde-([a-f])-(\d{2})$/.exec(s);
  if (m) return `SDE-${m[1].toUpperCase()}${m[2]}`;
  m = /^ai-([a-j])-(\d{2})$/.exec(s);
  if (m) return `AI-${m[1].toUpperCase()}${m[2]}`;
  m = /^cust-([a-f])-(\d{2})$/.exec(s);
  if (m) return `CFP-${m[1].toUpperCase()}${m[2]}`;
  m = /^mlops-(\d{2})$/.exec(s);
  if (m) return `MLO-${m[1]}`;
  m = /^arch-(\d{2})$/.exec(s);
  if (m) return `ARCH-${m[1]}`;
  m = /^cons-(\d{2})$/.exec(s);
  if (m) return `CON-${m[1]}`;
  return skillId.toUpperCase();
}

export function createEmptyMasteryState(): MasteryUserState {
  return {
    resourceProgress: {},
    problemAttempts: [],
    labSubmissions: {},
    assessmentResults: [],
    revisionSchedules: {},
    weeklyTasks: [],
    weakSkills: [],
    moduleNotes: {},
    verificationGates: {},
  };
}

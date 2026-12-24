import { ALL_SKILLS, SKILLS_BY_WING } from '@/data/skills';
import { PROJECTS, PROJECTS_BY_WING } from '@/data/projects';
import { ACTIVE_CERTIFICATIONS } from '@/data/certifications';
import { INTERVIEW_QUESTIONS, PRACTICAL_LABS } from '@/data/labsAndInterviews';
import { READINESS_COMPETENCIES } from '@/data/readinessAndPlan';
import type {
  BuildingComponentEvaluation,
  BuildingComponentId,
  CareerMilestoneEvaluation,
  ConstructionEvaluation,
  ConstructionStageInfo,
  PriorityLevel,
  RequirementEvaluation,
  SkillDefinition,
  SkillProgress,
  SkillStatus,
  UserCareerState,
  WingId,
  WingMetrics,
} from '@/types/fde';

export const CONSTRUCTION_STAGES: ConstructionStageInfo[] = [
  {
    stage: 0,
    code: 'STAGE 00',
    name: 'Empty Construction Site',
    tagline: 'Every great engineer starts with a foundation.',
    description:
      'Cleared site plot with surveyed boundary markings, construction equipment, and the FDE ASCENSION blueprint monument awaiting your first engineering milestones.',
    requiredComponentIds: ['site_prep'],
  },
  {
    stage: 1,
    code: 'STAGE 01',
    name: 'Foundation Construction',
    tagline: 'Excavation, steel rebar & poured concrete footings.',
    description:
      'Ground excavation, reinforcement rebar cages, and structural foundation slabs anchored by Python, CS fundamentals, SQL foundations, and ML mathematics.',
    requiredComponentIds: ['excavation_footings', 'foundation_slab', 'rebar_core'],
  },
  {
    stage: 2,
    code: 'STAGE 02',
    name: 'Concrete Structural Frame',
    tagline: 'Columns, girders, floor slabs & core staircases.',
    description:
      'Vertical structural columns, concrete floor decks, and core stairwells emerging from Advanced Python/TS, DSA, OOP, Backend fundamentals, Databases, and Classical ML.',
    requiredComponentIds: ['sde_structural_frame', 'ai_structural_frame', 'core_floors_stairs'],
  },
  {
    stage: 3,
    code: 'STAGE 03',
    name: 'Walls, Floors & Architecture',
    tagline: 'Precast walls, room partitions, glazing frames & multi-floor massing.',
    description:
      'Full architectural framing across SDE, AI Solutionist, and Customer-Facing wings powered by full-stack engineering, System Design, Deep Learning, LLMs, and Customer Discovery.',
    requiredComponentIds: ['sde_walls_enclosure', 'ai_walls_enclosure', 'customer_pavilion_shell'],
  },
  {
    stage: 4,
    code: 'STAGE 04',
    name: 'Technical Infrastructure',
    tagline: 'Electrical busways, server vaults, RAG archives & Agentic/MCP labs.',
    description:
      'Mission-critical engineering infrastructure comes online: Docker/K8s/Cloud grids, MLOps GPU server vaults, Production RAG laboratories, and Autonomous Agentic & MCP integration rooms.',
    requiredComponentIds: ['electrical_network_grid', 'mlops_server_room', 'rag_knowledge_lab', 'agentic_mcp_lab'],
  },
  {
    stage: 5,
    code: 'STAGE 05',
    name: 'Exterior Finishing',
    tagline: 'Architectural cladding, curtain-wall glass, lighting & landscaping.',
    description:
      'Refined glass curtain walls, Solutions Architecture sky-studio, AI Consulting executive suite, exterior architectural lighting, and manicured campus plazas.',
    requiredComponentIds: [
      'architecture_studio_shell',
      'consulting_suite_shell',
      'exterior_glass_cladding',
      'campus_landscaping_lighting',
    ],
  },
  {
    stage: 6,
    code: 'STAGE 06',
    name: 'Interior Finishing & Furnishing',
    tagline: 'Developer bays, AI holo-tables, client theatre & achievement gallery.',
    description:
      'Polished floors, acoustic ceilings, workstations, neural labs, executive presentation theatre, consulting boardrooms, and illuminated Atrium certification monoliths.',
    requiredComponentIds: [
      'sde_workstations',
      'ai_research_equipment',
      'customer_demo_theatre',
      'architecture_holo_studio',
      'consulting_boardroom',
      'atrium_cert_gallery',
    ],
  },
  {
    stage: 7,
    code: 'STAGE 07',
    name: 'Complete FDE Headquarters',
    tagline: 'Fully operational futuristic Forward Deployed Engineering headquarters.',
    description:
      'The crowned Central FDE Spire illuminates only after verified production projects, live cloud deployments, client-facing delivery proof, and all 20 Career Readiness gates are satisfied.',
    requiredComponentIds: ['fde_command_spire'],
  },
];

const PRIORITY_WEIGHT: Record<PriorityLevel, number> = {
  'Must Learn': 3.0,
  'Should Learn': 2.0,
  'Advanced Spec': 1.5,
  'Optional/Emerging': 1.0,
};

const STATUS_FACTOR: Record<SkillStatus, number> = {
  'Not Started': 0,
  Learning: 0.16,
  Practicing: 0.38,
  Implemented: 0.68,
  'Production Ready': 0.92,
  Mastered: 1.0,
};

export function hasSkillEvidence(p?: SkillProgress): boolean {
  if (!p) return false;
  return Boolean(
    (p.githubUrl && p.githubUrl.trim().length > 4) ||
      (p.evidenceLinks && p.evidenceLinks.some((u) => u.trim().length > 4)) ||
      (p.notes && p.notes.trim().length >= 20)
  );
}

/**
 * Computes effective 0..1 mastery score for a single skill combining status, proficiency,
 * and evidence requirement for top tiers.
 */
export function computeSkillScore(p?: SkillProgress): number {
  if (!p || p.status === 'Not Started') return 0;
  const statusVal = STATUS_FACTOR[p.status] ?? 0;
  const profVal = Math.max(0, Math.min(5, p.proficiency || 0)) / 5;
  // Blend status (65%) and proficiency (35%); cap at 0.72 if Production Ready/Mastered lacks evidence
  let score = statusVal * 0.65 + profVal * 0.35;
  if ((p.status === 'Production Ready' || p.status === 'Mastered') && !hasSkillEvidence(p)) {
    score = Math.min(score, 0.72);
  }
  return Math.max(0, Math.min(1, score));
}

export function isSkillCompleted(p?: SkillProgress): boolean {
  if (!p) return false;
  return p.status === 'Production Ready' || p.status === 'Mastered';
}

export function isSkillActiveAtLeast(p: SkillProgress | undefined, minStatus: SkillStatus): boolean {
  if (!p) return false;
  const order: SkillStatus[] = [
    'Not Started',
    'Learning',
    'Practicing',
    'Implemented',
    'Production Ready',
    'Mastered',
  ];
  return order.indexOf(p.status) >= order.indexOf(minStatus);
}

function isProjectSubstantial(status?: string): boolean {
  return status === 'Deployment' || status === 'Production Ready' || status === 'Completed';
}

function isProjectProductionComplete(status?: string): boolean {
  return status === 'Production Ready' || status === 'Completed';
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function countMatchingSkills(
  skills: SkillDefinition[],
  state: UserCareerState,
  minStatus: SkillStatus,
  minProficiency = 1
): number {
  return skills.filter((s) => {
    const p = state.skills[s.id];
    return isSkillActiveAtLeast(p, minStatus) && (p?.proficiency ?? 0) >= minProficiency;
  }).length;
}

function domainSkills(wingId: WingId, domainCodes: string[]): SkillDefinition[] {
  return SKILLS_BY_WING[wingId].filter((s) => domainCodes.includes(s.domainCode));
}

function skillIdsList(ids: string[], state: UserCareerState, minStatus: SkillStatus, minProf = 1) {
  const met: string[] = [];
  const missing: string[] = [];
  for (const id of ids) {
    const p = state.skills[id];
    const def = ALL_SKILLS.find((s) => s.id === id);
    const label = def ? def.name : id;
    if (isSkillActiveAtLeast(p, minStatus) && (p?.proficiency ?? 0) >= minProf) {
      met.push(label);
    } else {
      missing.push(label);
    }
  }
  return { met, missing };
}

function evaluateWingMetrics(wingId: WingId, state: UserCareerState): WingMetrics {
  const list = SKILLS_BY_WING[wingId];
  let notStarted = 0;
  let inProgress = 0;
  let implemented = 0;
  let productionReady = 0;
  let mastered = 0;
  let weightedSum = 0;
  let totalWeight = 0;
  let profSum = 0;
  let totalEstimatedHours = 0;
  let remainingHours = 0;

  for (const s of list) {
    const p = state.skills[s.id];
    const w = PRIORITY_WEIGHT[s.priority];
    totalWeight += w;
    totalEstimatedHours += s.estimatedHours;

    if (!p || p.status === 'Not Started') {
      notStarted++;
      remainingHours += s.estimatedHours;
    } else {
      profSum += p.proficiency || 0;
      if (p.status === 'Learning' || p.status === 'Practicing') {
        inProgress++;
        remainingHours += s.estimatedHours * (p.status === 'Learning' ? 0.75 : 0.45);
      } else if (p.status === 'Implemented') {
        implemented++;
        remainingHours += s.estimatedHours * 0.2;
      } else if (p.status === 'Production Ready') {
        productionReady++;
      } else if (p.status === 'Mastered') {
        mastered++;
      }
      weightedSum += computeSkillScore(p) * w;
    }
  }

  const wingProjects = PROJECTS_BY_WING[wingId];
  const projectsCompleted = wingProjects.filter((proj) =>
    isProjectProductionComplete(state.projects[proj.id]?.status)
  ).length;

  const wingLabs = PRACTICAL_LABS.filter((l) => l.wingId === wingId);
  const labsCompleted = wingLabs.filter((l) => state.labs[l.id]?.completed).length;

  const certsPassed = ACTIVE_CERTIFICATIONS.filter(
    (c) =>
      c.wingId === wingId &&
      state.certifications[c.id]?.status === 'Passed' &&
      state.certifications[c.id]?.confirmedPassed
  ).length;

  const weightedProgress = totalWeight > 0 ? (weightedSum / totalWeight) * 100 : 0;
  const avgProficiency = list.length > 0 ? profSum / list.length : 0;

  // Derive local 0..7 architectural construction level for this individual wing in 3D
  let wingStage = 0;
  if (weightedProgress >= 4) wingStage = 1; // Foundation
  if (weightedProgress >= 14) wingStage = 2; // Structural concrete columns/slabs
  if (weightedProgress >= 28) wingStage = 3; // Walls & partitions
  if (weightedProgress >= 44) wingStage = 4; // Tech infra & lighting conduits
  if (weightedProgress >= 60) wingStage = 5; // Curtain glass & exterior cladding
  if (weightedProgress >= 75 && (projectsCompleted >= 1 || labsCompleted >= 2)) wingStage = 6; // Furnished interior
  if (weightedProgress >= 88 && projectsCompleted >= 2 && (labsCompleted >= 3 || certsPassed >= 1)) {
    wingStage = 7; // Fully operational wing
  }

  return {
    wingId,
    totalSkills: list.length,
    notStarted,
    inProgress,
    implemented,
    productionReady,
    mastered,
    completedCount: productionReady + mastered,
    weightedProgress: Math.round(weightedProgress * 10) / 10,
    avgProficiency: Math.round(avgProficiency * 100) / 100,
    totalEstimatedHours,
    remainingHours: Math.round(remainingHours),
    projectsCompleted,
    totalProjects: wingProjects.length,
    labsCompleted,
    totalLabs: wingLabs.length,
    certsPassed,
    wingStage,
  };
}

export function evaluateConstruction(state: UserCareerState): ConstructionEvaluation {
  const wingIds: WingId[] = ['sde', 'ai', 'customer', 'mlops', 'architecture', 'consulting'];
  const wingMetrics = Object.fromEntries(
    wingIds.map((id) => [id, evaluateWingMetrics(id, state)])
  ) as Record<WingId, WingMetrics>;

  // Career Readiness strict audit (20 competencies)
  let readinessPassedCount = 0;
  const readinessBlockers: string[] = [];
  for (const comp of READINESS_COMPETENCIES) {
    const assess = state.readiness[comp.id];
    const hasEvidence = Boolean(
      assess &&
        assess.verifiedBySelfAudit &&
        ((assess.evidenceLinks && assess.evidenceLinks.some((l) => l.trim().length > 4)) ||
          assess.evidenceSummary.trim().length >= 25)
    );
    const passes = Boolean(assess && assess.score >= comp.minGate && hasEvidence);
    if (passes) {
      readinessPassedCount++;
    } else {
      readinessBlockers.push(
        `${comp.name} (needs score >= ${comp.minGate} + verified evidence)`
      );
    }
  }

  const totalProjectsProd = PROJECTS.filter((p) =>
    isProjectProductionComplete(state.projects[p.id]?.status)
  ).length;
  const totalProjectsSubstantial = PROJECTS.filter((p) =>
    isProjectSubstantial(state.projects[p.id]?.status)
  ).length;
  const sdeProjectsProd = PROJECTS_BY_WING.sde.filter((p) =>
    isProjectProductionComplete(state.projects[p.id]?.status)
  ).length;
  const aiProjectsProd = PROJECTS_BY_WING.ai.filter((p) =>
    isProjectProductionComplete(state.projects[p.id]?.status)
  ).length;
  const mlopsProjectsProd = PROJECTS_BY_WING.mlops.filter((p) =>
    isProjectProductionComplete(state.projects[p.id]?.status)
  ).length;
  const archProjectsProd = PROJECTS_BY_WING.architecture.filter((p) =>
    isProjectProductionComplete(state.projects[p.id]?.status)
  ).length;
  const consultingProjectsProd = PROJECTS_BY_WING.consulting.filter((p) =>
    isProjectProductionComplete(state.projects[p.id]?.status)
  ).length;

  const totalLabsDone = PRACTICAL_LABS.filter((l) => state.labs[l.id]?.completed).length;
  const sdeLabsDone = PRACTICAL_LABS.filter((l) => l.wingId === 'sde' && state.labs[l.id]?.completed).length;
  const aiLabsDone = PRACTICAL_LABS.filter((l) => l.wingId === 'ai' && state.labs[l.id]?.completed).length;
  const customerLabsDone = PRACTICAL_LABS.filter((l) => l.wingId === 'customer' && state.labs[l.id]?.completed).length;

  const passedCertsCount = ACTIVE_CERTIFICATIONS.filter(
    (c) => state.certifications[c.id]?.status === 'Passed' && state.certifications[c.id]?.confirmedPassed
  ).length;

  const interviewsConfident = INTERVIEW_QUESTIONS.filter((q) => {
    const st = state.interviews[q.id]?.status;
    return st === 'Confident' || st === 'Mastered';
  }).length;

  const loggedMinutes = state.sessions.reduce((acc, s) => acc + (s.durationMinutes || 0), 0);
  const weeklyActualHours = Object.values(state.weeklyPlan).reduce((acc, w) => acc + (w.actualHours || 0), 0);
  const loggedHours = Math.round((loggedMinutes / 60 + weeklyActualHours) * 10) / 10;

  // Helper to evaluate a component cleanly with prerequisite gating
  const components = {} as Record<BuildingComponentId, BuildingComponentEvaluation>;

  function registerComponent(cfg: {
    id: BuildingComponentId;
    name: string;
    stage: number;
    wingId: WingId | 'core';
    roomName: string;
    description: string;
    prerequisiteIds: BuildingComponentId[];
    requirements: RequirementEvaluation[];
  }) {
    const prereqsMet = cfg.prerequisiteIds.every((pid) => components[pid]?.unlocked);
    const reqProgress =
      cfg.requirements.length === 0
        ? 1
        : cfg.requirements.reduce((sum, r) => sum + clamp01(r.target > 0 ? r.current / r.target : 1), 0) /
          cfg.requirements.length;
    const allReqsMet = cfg.requirements.every((r) => r.satisfied);
    const unlocked = prereqsMet && allReqsMet;

    components[cfg.id] = {
      id: cfg.id,
      name: cfg.name,
      stage: cfg.stage,
      wingId: cfg.wingId,
      roomName: cfg.roomName,
      description: cfg.description,
      unlocked,
      progress: unlocked ? 1 : Math.round(reqProgress * 100) / 100,
      prerequisitesMet: prereqsMet,
      prerequisiteIds: cfg.prerequisiteIds,
      requirements: cfg.requirements,
    };
  }

  // ===== STAGE 0 =====
  registerComponent({
    id: 'site_prep',
    name: 'Surveyed Construction Site & Boundary',
    stage: 0,
    wingId: 'core',
    roomName: 'Campus Construction Site',
    description: 'Cleared plot of land with surveyed grid markings, safety boundary, and FDE ASCENSION monument.',
    prerequisiteIds: [],
    requirements: [
      {
        label: 'Site initialized',
        satisfied: true,
        current: 1,
        target: 1,
        unit: 'site',
        detail: 'Ready for excavation and foundation engineering.',
      },
    ],
  });

  // ===== STAGE 1 — FOUNDATION CONSTRUCTION =====
  const progFoundations = domainSkills('sde', ['A']);
  const sqlFoundations = skillIdsList(['sde-c-05', 'sde-c-01', 'sde-f-01', 'sde-f-06'], state, 'Learning', 1);
  const mathFoundations = skillIdsList(['ai-a-01', 'ai-a-02', 'ai-a-03', 'ai-a-04'], state, 'Learning', 1);
  const pythonReady = skillIdsList(['sde-a-01'], state, 'Practicing', 2);

  const progStarted = countMatchingSkills(progFoundations, state, 'Learning', 1);
  const progPracticing = countMatchingSkills(progFoundations, state, 'Practicing', 2);

  registerComponent({
    id: 'excavation_footings',
    name: 'Ground Excavation & Footings',
    stage: 1,
    wingId: 'core',
    roomName: 'Site Excavation Pit',
    description: 'Excavates foundation trenches and pours structural ground footings.',
    prerequisiteIds: ['site_prep'],
    requirements: [
      {
        label: 'Python (Beginner to Advanced) at Practicing+ (Score >= 2)',
        satisfied: pythonReady.missing.length === 0,
        current: pythonReady.met.length,
        target: 1,
        unit: 'skill',
        detail: pythonReady.missing.length === 0 ? 'Python foundation verified' : 'Advance Python to Practicing (Proficiency >= 2)',
      },
      {
        label: 'Programming Foundations started (Learning+)',
        satisfied: progStarted >= 4,
        current: Math.min(progStarted, 4),
        target: 4,
        unit: 'skills',
        detail: `${progStarted}/4 Programming Foundation skills active`,
      },
    ],
  });

  registerComponent({
    id: 'foundation_slab',
    name: 'Reinforced Concrete Foundation Slab',
    stage: 1,
    wingId: 'sde',
    roomName: 'Foundation & Algorithms Bay',
    description: 'Pours the load-bearing concrete foundation slab supporting all 6 wings.',
    prerequisiteIds: ['excavation_footings'],
    requirements: [
      {
        label: 'Programming Foundations at Practicing+ (Score >= 2)',
        satisfied: progPracticing >= 6,
        current: Math.min(progPracticing, 6),
        target: 6,
        unit: 'skills',
        detail: `${progPracticing}/6 SDE Domain A skills at Practicing+`,
      },
      {
        label: 'SQL, Postgres, Git & Linux Foundations (Learning+)',
        satisfied: sqlFoundations.met.length >= 3,
        current: Math.min(sqlFoundations.met.length, 3),
        target: 3,
        unit: 'skills',
        detail:
          sqlFoundations.missing.length === 0
            ? 'Core SQL, Postgres, Git & Linux underway'
            : `Remaining options: ${sqlFoundations.missing.join(', ')}`,
      },
    ],
  });

  registerComponent({
    id: 'rebar_core',
    name: 'Steel Rebar Reinforcement Cage',
    stage: 1,
    wingId: 'ai',
    roomName: 'Central Foundation Core',
    description: 'Installs vertical steel reinforcement anchoring the AI & Engineering core.',
    prerequisiteIds: ['foundation_slab'],
    requirements: [
      {
        label: 'ML Mathematics & Statistics (LinAlg, Calc, Prob, Stats) started',
        satisfied: mathFoundations.met.length >= 2,
        current: Math.min(mathFoundations.met.length, 2),
        target: 2,
        unit: 'skills',
        detail:
          mathFoundations.met.length >= 2
            ? 'Math foundations active'
            : `Start at least 2 of: ${mathFoundations.missing.join(', ')}`,
      },
      {
        label: 'First Practical Lab Completed',
        satisfied: totalLabsDone >= 1,
        current: Math.min(totalLabsDone, 1),
        target: 1,
        unit: 'lab',
        detail: `${totalLabsDone}/1 hands-on practical lab completed`,
      },
    ],
  });

  // ===== STAGE 2 — CONCRETE STRUCTURAL FRAME =====
  const sdeCoreFrameSkills = skillIdsList(
    ['sde-a-01', 'sde-a-02', 'sde-a-04', 'sde-a-06', 'sde-b-01', 'sde-b-06', 'sde-c-01', 'sde-c-05'],
    state,
    'Practicing',
    2
  );
  const backendPracticing = countMatchingSkills(domainSkills('sde', ['B', 'C']), state, 'Practicing', 2);
  const mlFoundPracticing = countMatchingSkills(domainSkills('ai', ['A']), state, 'Practicing', 2);

  registerComponent({
    id: 'sde_structural_frame',
    name: 'SDE Concrete Columns & Beams',
    stage: 2,
    wingId: 'sde',
    roomName: 'Backend & API Engineering Studio',
    description: 'Erects structural columns and girders for the Software Development Engineering wing.',
    prerequisiteIds: ['rebar_core'],
    requirements: [
      {
        label: 'Core SDE Pillars (Python, TS, OOP, DSA, FastAPI, REST, Postgres, SQL) at Practicing+',
        satisfied: sdeCoreFrameSkills.met.length >= 6,
        current: Math.min(sdeCoreFrameSkills.met.length, 6),
        target: 6,
        unit: 'skills',
        detail:
          sdeCoreFrameSkills.missing.length === 0
            ? 'All 8 core SDE structural skills active'
            : `Remaining: ${sdeCoreFrameSkills.missing.slice(0, 4).join(', ')}`,
      },
      {
        label: 'Backend & Database skills at Practicing+',
        satisfied: backendPracticing >= 8,
        current: Math.min(backendPracticing, 8),
        target: 8,
        unit: 'skills',
        detail: `${backendPracticing}/8 Backend & DB skills practicing`,
      },
    ],
  });

  registerComponent({
    id: 'ai_structural_frame',
    name: 'AI Research Wing Structural Columns',
    stage: 2,
    wingId: 'ai',
    roomName: 'ML & Deep Learning Foundations Lab',
    description: 'Raises the cantilevered structural frame of the AI Solutionist research laboratory.',
    prerequisiteIds: ['rebar_core'],
    requirements: [
      {
        label: 'Math & Classical ML Foundations at Practicing+ (Score >= 2)',
        satisfied: mlFoundPracticing >= 6,
        current: Math.min(mlFoundPracticing, 6),
        target: 6,
        unit: 'skills',
        detail: `${mlFoundPracticing}/6 ML Foundation skills at Practicing+`,
      },
    ],
  });

  registerComponent({
    id: 'core_floors_stairs',
    name: 'Multi-Level Floor Slabs & Staircases',
    stage: 2,
    wingId: 'core',
    roomName: 'Central Atrium Core',
    description: 'Pours upper floor decks and concrete staircases connecting Levels 1–3.',
    prerequisiteIds: ['sde_structural_frame', 'ai_structural_frame'],
    requirements: [
      {
        label: 'SDE Wing Weighted Progress >= 20%',
        satisfied: wingMetrics.sde.weightedProgress >= 20,
        current: Math.min(wingMetrics.sde.weightedProgress, 20),
        target: 20,
        unit: '%',
        detail: `SDE weighted mastery at ${wingMetrics.sde.weightedProgress}%`,
      },
      {
        label: 'Practical Labs Completed >= 3',
        satisfied: totalLabsDone >= 3,
        current: Math.min(totalLabsDone, 3),
        target: 3,
        unit: 'labs',
        detail: `${totalLabsDone}/3 hands-on labs completed`,
      },
    ],
  });

  // ===== STAGE 3 — WALLS, FLOORS & ARCHITECTURE =====
  const sdeImplemented = countMatchingSkills(SKILLS_BY_WING.sde, state, 'Implemented', 3);
  const dlLlmPracticing = countMatchingSkills(domainSkills('ai', ['B', 'C']), state, 'Practicing', 2);
  const discoveryPracticing = countMatchingSkills(domainSkills('customer', ['A', 'B']), state, 'Practicing', 2);

  registerComponent({
    id: 'sde_walls_enclosure',
    name: 'SDE Precast Walls & Room Partitions',
    stage: 3,
    wingId: 'sde',
    roomName: 'AI Frontend & Streaming Lab',
    description: 'Builds architectural walls, window mullions, and studio partitions across Backend, DB, Frontend, and System Design.',
    prerequisiteIds: ['core_floors_stairs'],
    requirements: [
      {
        label: 'SDE skills at Implemented+ (Score >= 3)',
        satisfied: sdeImplemented >= 16,
        current: Math.min(sdeImplemented, 16),
        target: 16,
        unit: 'skills',
        detail: `${sdeImplemented}/16 SDE skills implemented`,
      },
      {
        label: 'At least 1 SDE Project in Deployment / Production / Completed',
        satisfied: PROJECTS_BY_WING.sde.filter((p) => isProjectSubstantial(state.projects[p.id]?.status)).length >= 1,
        current: Math.min(
          PROJECTS_BY_WING.sde.filter((p) => isProjectSubstantial(state.projects[p.id]?.status)).length,
          1
        ),
        target: 1,
        unit: 'project',
        detail: 'Ship your first production-styled SDE API or SaaS project',
      },
    ],
  });

  registerComponent({
    id: 'ai_walls_enclosure',
    name: 'AI Wing Architectural Shell & Labs',
    stage: 3,
    wingId: 'ai',
    roomName: 'LLM & Inference Research Bay',
    description: 'Encloses the Deep Learning, Transformer, and LLM Engineering research bays.',
    prerequisiteIds: ['core_floors_stairs'],
    requirements: [
      {
        label: 'Deep Learning & LLM Engineering skills at Practicing+ (Score >= 2)',
        satisfied: dlLlmPracticing >= 12,
        current: Math.min(dlLlmPracticing, 12),
        target: 12,
        unit: 'skills',
        detail: `${dlLlmPracticing}/12 Deep Learning & LLM skills practicing`,
      },
      {
        label: 'Transformers & LLM Fundamentals at Implemented+ (Score >= 3)',
        satisfied: skillIdsList(['ai-b-10', 'ai-c-01', 'ai-c-07'], state, 'Implemented', 3).missing.length === 0,
        current: skillIdsList(['ai-b-10', 'ai-c-01', 'ai-c-07'], state, 'Implemented', 3).met.length,
        target: 3,
        unit: 'skills',
        detail: 'Implement Transformers, LLM Fundamentals & Structured Outputs',
      },
    ],
  });

  registerComponent({
    id: 'customer_pavilion_shell',
    name: 'Customer Collaboration Pavilion Structure',
    stage: 3,
    wingId: 'customer',
    roomName: 'Customer Discovery & Process Mapping Studio',
    description: 'Constructs the curved glass pavilion housing Discovery studios and Executive Demo spaces.',
    prerequisiteIds: ['core_floors_stairs'],
    requirements: [
      {
        label: 'Customer Discovery & Technical Communication skills at Practicing+',
        satisfied: discoveryPracticing >= 6,
        current: Math.min(discoveryPracticing, 6),
        target: 6,
        unit: 'skills',
        detail: `${discoveryPracticing}/6 Discovery & Comm skills practicing`,
      },
      {
        label: 'Customer-Facing Simulation Lab Completed',
        satisfied: customerLabsDone >= 1,
        current: Math.min(customerLabsDone, 1),
        target: 1,
        unit: 'lab',
        detail: `${customerLabsDone}/1 client simulation lab completed`,
      },
    ],
  });

  // ===== STAGE 4 — TECHNICAL INFRASTRUCTURE =====
  const infraSkills = skillIdsList(
    ['sde-f-03', 'sde-f-04', 'sde-f-05', 'sde-f-09', 'sde-f-10', 'sde-b-09'],
    state,
    'Implemented',
    3
  );
  const mlopsImplemented = countMatchingSkills(SKILLS_BY_WING.mlops, state, 'Implemented', 3);
  const ragImplemented = countMatchingSkills(domainSkills('ai', ['D']), state, 'Implemented', 3);
  const agentMcpImplemented = countMatchingSkills(domainSkills('ai', ['E', 'F', 'G']), state, 'Implemented', 3);

  registerComponent({
    id: 'electrical_network_grid',
    name: 'Electrical Busways, Security & Cloud Network Grid',
    stage: 4,
    wingId: 'sde',
    roomName: 'Production Engineering & QA Suite',
    description: 'Installs campus power conduits, high-speed networking, CI/CD, Docker/K8s, IaC, and AppSec systems.',
    prerequisiteIds: ['sde_walls_enclosure'],
    requirements: [
      {
        label: 'CI/CD, Docker, Kubernetes, Terraform, Cloud & AuthN/AuthZ at Implemented+',
        satisfied: infraSkills.met.length >= 5,
        current: Math.min(infraSkills.met.length, 5),
        target: 5,
        unit: 'skills',
        detail:
          infraSkills.missing.length === 0
            ? 'Core cloud & container grid active'
            : `Still needed: ${infraSkills.missing.join(', ')}`,
      },
      {
        label: 'SDE Practical Labs Completed >= 4',
        satisfied: sdeLabsDone >= 4,
        current: Math.min(sdeLabsDone, 4),
        target: 4,
        unit: 'labs',
        detail: `${sdeLabsDone}/4 SDE production labs completed`,
      },
    ],
  });

  registerComponent({
    id: 'mlops_server_room',
    name: 'MLOps GPU Data Centre & Cooling Systems',
    stage: 4,
    wingId: 'mlops',
    roomName: 'GPU Inference & Serving Vault',
    description: 'Equips the subterranean GPU server vault, cooling manifolds, MLflow registry, serving engines, and drift monitors.',
    prerequisiteIds: ['electrical_network_grid', 'ai_walls_enclosure'],
    requirements: [
      {
        label: 'AI Systems & MLOps skills at Implemented+ (Score >= 3)',
        satisfied: mlopsImplemented >= 8,
        current: Math.min(mlopsImplemented, 8),
        target: 8,
        unit: 'skills',
        detail: `${mlopsImplemented}/8 MLOps skills implemented`,
      },
      {
        label: 'MLOps Project Deployed / Production Ready',
        satisfied: PROJECTS_BY_WING.mlops.filter((p) => isProjectSubstantial(state.projects[p.id]?.status)).length >= 1,
        current: Math.min(
          PROJECTS_BY_WING.mlops.filter((p) => isProjectSubstantial(state.projects[p.id]?.status)).length,
          1
        ),
        target: 1,
        unit: 'project',
        detail: 'Deploy at least 1 MLOps pipeline or monitoring platform',
      },
    ],
  });

  registerComponent({
    id: 'rag_knowledge_lab',
    name: 'AI Knowledge Archive Laboratory (RAG)',
    stage: 4,
    wingId: 'ai',
    roomName: 'RAG Knowledge Archive Laboratory',
    description: 'Constructs the high-precision hybrid retrieval, reranking, and ACL-governed knowledge vault inside the AI wing.',
    prerequisiteIds: ['ai_walls_enclosure'],
    requirements: [
      {
        label: 'RAG & Vector DB skills at Implemented+ (Score >= 3)',
        satisfied: ragImplemented >= 10,
        current: Math.min(ragImplemented, 10),
        target: 10,
        unit: 'skills',
        detail: `${ragImplemented}/10 RAG skills implemented`,
      },
      {
        label: 'Production-Grade RAG Project at Deployment+',
        satisfied: isProjectSubstantial(state.projects['proj-ai-01']?.status),
        current: isProjectSubstantial(state.projects['proj-ai-01']?.status) ? 1 : 0,
        target: 1,
        unit: 'project',
        detail: 'Deploy Production-Grade RAG System (proj-ai-01)',
      },
    ],
  });

  registerComponent({
    id: 'agentic_mcp_lab',
    name: 'Autonomous Systems & MCP Integration Lab',
    stage: 4,
    wingId: 'ai',
    roomName: 'Autonomous Agentic & MCP Integration Lab',
    description: 'Installs stateful LangGraph/ADK agent sandboxes and OAuth 2.1 Streamable HTTP MCP integration bridges.',
    prerequisiteIds: ['rag_knowledge_lab'],
    requirements: [
      {
        label: 'Agentic AI, Frameworks & MCP skills at Implemented+ (Score >= 3)',
        satisfied: agentMcpImplemented >= 16,
        current: Math.min(agentMcpImplemented, 16),
        target: 16,
        unit: 'skills',
        detail: `${agentMcpImplemented}/16 Agentic & MCP skills implemented`,
      },
      {
        label: 'At least 2 Agentic/MCP AI Projects at Deployment+',
        satisfied:
          ['proj-ai-03', 'proj-ai-04', 'proj-ai-05', 'proj-ai-06'].filter((id) =>
            isProjectSubstantial(state.projects[id]?.status)
          ).length >= 2,
        current: Math.min(
          ['proj-ai-03', 'proj-ai-04', 'proj-ai-05', 'proj-ai-06'].filter((id) =>
            isProjectSubstantial(state.projects[id]?.status)
          ).length,
          2
        ),
        target: 2,
        unit: 'projects',
        detail: 'Ship at least 2 of Multi-Agent Research, Workflow Agent, MCP Assistant, or Support Platform',
      },
    ],
  });

  // ===== STAGE 5 — EXTERIOR FINISHING =====
  const archImplemented = countMatchingSkills(SKILLS_BY_WING.architecture, state, 'Implemented', 3);
  const consImplemented = countMatchingSkills(SKILLS_BY_WING.consulting, state, 'Implemented', 3);
  const evalSecImplemented = countMatchingSkills(domainSkills('ai', ['I']), state, 'Implemented', 3);

  registerComponent({
    id: 'architecture_studio_shell',
    name: 'Solutions Architecture Sky Studio',
    stage: 5,
    wingId: 'architecture',
    roomName: 'Cloud Well-Architected Drafting Studio',
    description: 'Raises the elevated titanium-and-glass Solutions Architecture studio overlooking the campus.',
    prerequisiteIds: ['electrical_network_grid'],
    requirements: [
      {
        label: 'Solutions Architecture skills at Implemented+ (Score >= 3)',
        satisfied: archImplemented >= 10,
        current: Math.min(archImplemented, 10),
        target: 10,
        unit: 'skills',
        detail: `${archImplemented}/10 Solutions Architecture skills implemented`,
      },
      {
        label: 'At least 1 Solutions Architecture Project Production Ready',
        satisfied: archProjectsProd >= 1,
        current: Math.min(archProjectsProd, 1),
        target: 1,
        unit: 'project',
        detail: `${archProjectsProd}/1 Architecture project completed`,
      },
    ],
  });

  registerComponent({
    id: 'consulting_suite_shell',
    name: 'AI Consulting Executive Pavilion',
    stage: 5,
    wingId: 'consulting',
    roomName: 'AI Readiness & Opportunity Boardroom',
    description: 'Constructs the panoramic consulting suite dedicated to AI readiness, governance, and CFO-defensible ROI.',
    prerequisiteIds: ['customer_pavilion_shell'],
    requirements: [
      {
        label: 'AI Consulting skills at Implemented+ (Score >= 3)',
        satisfied: consImplemented >= 7,
        current: Math.min(consImplemented, 7),
        target: 7,
        unit: 'skills',
        detail: `${consImplemented}/7 AI Consulting skills implemented`,
      },
      {
        label: 'At least 1 Consulting Project Production Ready',
        satisfied: consultingProjectsProd >= 1,
        current: Math.min(consultingProjectsProd, 1),
        target: 1,
        unit: 'project',
        detail: `${consultingProjectsProd}/1 Consulting case study/ROI model completed`,
      },
    ],
  });

  registerComponent({
    id: 'exterior_glass_cladding',
    name: 'Architectural Cladding & Curtain-Wall Glazing',
    stage: 5,
    wingId: 'core',
    roomName: 'Campus Facade Envelope',
    description: 'Transforms raw concrete structures with architectural plaster, reflective glass curtain walls, and anodized louvers.',
    prerequisiteIds: ['mlops_server_room', 'agentic_mcp_lab', 'architecture_studio_shell'],
    requirements: [
      {
        label: 'AI Evaluation & Security (Domain I) at Implemented+',
        satisfied: evalSecImplemented >= 8,
        current: Math.min(evalSecImplemented, 8),
        target: 8,
        unit: 'skills',
        detail: `${evalSecImplemented}/8 AI Evaluation & Security skills implemented`,
      },
      {
        label: 'Production-Ready / Completed Projects >= 5',
        satisfied: totalProjectsProd >= 5,
        current: Math.min(totalProjectsProd, 5),
        target: 5,
        unit: 'projects',
        detail: `${totalProjectsProd}/5 production-grade projects completed`,
      },
    ],
  });

  registerComponent({
    id: 'campus_landscaping_lighting',
    name: 'Architectural Lighting & Campus Landscaping',
    stage: 5,
    wingId: 'core',
    roomName: 'Outdoor Plaza & Reflecting Pools',
    description: 'Adds stone walkways, architectural facade uplighting, reflecting water courts, and manicured trees.',
    prerequisiteIds: ['exterior_glass_cladding', 'consulting_suite_shell'],
    requirements: [
      {
        label: 'Overall Curriculum Weighted Mastery >= 45%',
        satisfied:
          (wingMetrics.sde.weightedProgress +
            wingMetrics.ai.weightedProgress +
            wingMetrics.customer.weightedProgress +
            wingMetrics.mlops.weightedProgress +
            wingMetrics.architecture.weightedProgress +
            wingMetrics.consulting.weightedProgress) /
            6 >=
          45,
        current: Math.min(
          Math.round(
            (wingMetrics.sde.weightedProgress +
              wingMetrics.ai.weightedProgress +
              wingMetrics.customer.weightedProgress +
              wingMetrics.mlops.weightedProgress +
              wingMetrics.architecture.weightedProgress +
              wingMetrics.consulting.weightedProgress) /
              6
          ),
          45
        ),
        target: 45,
        unit: '%',
        detail: 'Average weighted mastery across all 6 competency wings',
      },
      {
        label: 'Hands-On Practical Labs Completed >= 12',
        satisfied: totalLabsDone >= 12,
        current: Math.min(totalLabsDone, 12),
        target: 12,
        unit: 'labs',
        detail: `${totalLabsDone}/12 practical labs completed`,
      },
    ],
  });

  // ===== STAGE 6 — INTERIOR FINISHING & FURNISHING =====
  registerComponent({
    id: 'sde_workstations',
    name: 'SDE Engineering Studios & Developer Workstations',
    stage: 6,
    wingId: 'sde',
    roomName: 'Backend & API Engineering Studio',
    description: 'Furnishes developer bays, multi-monitor consoles, testing rooms, and polished concrete studios.',
    prerequisiteIds: ['exterior_glass_cladding'],
    requirements: [
      {
        label: 'SDE Weighted Mastery >= 65%',
        satisfied: wingMetrics.sde.weightedProgress >= 65,
        current: Math.min(wingMetrics.sde.weightedProgress, 65),
        target: 65,
        unit: '%',
        detail: `SDE weighted mastery: ${wingMetrics.sde.weightedProgress}%`,
      },
      {
        label: 'SDE Production Projects Completed >= 3',
        satisfied: sdeProjectsProd >= 3,
        current: Math.min(sdeProjectsProd, 3),
        target: 3,
        unit: 'projects',
        detail: `${sdeProjectsProd}/3 SDE production projects`,
      },
    ],
  });

  registerComponent({
    id: 'ai_research_equipment',
    name: 'AI Research Holo-Tables & Neural Equipment',
    stage: 6,
    wingId: 'ai',
    roomName: 'AI Evaluation & Red-Teaming Chamber',
    description: 'Installs illuminated neural visualization cores, red-teaming consoles, and multimodal evaluation equipment.',
    prerequisiteIds: ['exterior_glass_cladding'],
    requirements: [
      {
        label: 'AI Solutionist Weighted Mastery >= 60%',
        satisfied: wingMetrics.ai.weightedProgress >= 60,
        current: Math.min(wingMetrics.ai.weightedProgress, 60),
        target: 60,
        unit: '%',
        detail: `AI Solutionist weighted mastery: ${wingMetrics.ai.weightedProgress}%`,
      },
      {
        label: 'AI Solutionist Production Projects >= 4',
        satisfied: aiProjectsProd >= 4,
        current: Math.min(aiProjectsProd, 4),
        target: 4,
        unit: 'projects',
        detail: `${aiProjectsProd}/4 AI production projects`,
      },
      {
        label: 'AI Practical Labs Completed >= 6',
        satisfied: aiLabsDone >= 6,
        current: Math.min(aiLabsDone, 6),
        target: 6,
        unit: 'labs',
        detail: `${aiLabsDone}/6 AI hands-on labs`,
      },
    ],
  });

  registerComponent({
    id: 'customer_demo_theatre',
    name: 'Executive Presentation Theatre & Demo Lounge',
    stage: 6,
    wingId: 'customer',
    roomName: 'Executive Demonstration Theatre',
    description: 'Furnishes tiered executive seating, live demonstration wall, and client delivery war rooms.',
    prerequisiteIds: ['campus_landscaping_lighting'],
    requirements: [
      {
        label: 'Customer-Facing Weighted Mastery >= 60%',
        satisfied: wingMetrics.customer.weightedProgress >= 60,
        current: Math.min(wingMetrics.customer.weightedProgress, 60),
        target: 60,
        unit: '%',
        detail: `Customer Partner mastery: ${wingMetrics.customer.weightedProgress}%`,
      },
      {
        label: 'Customer Simulation Labs Completed >= 3',
        satisfied: customerLabsDone >= 3,
        current: Math.min(customerLabsDone, 3),
        target: 3,
        unit: 'labs',
        detail: `${customerLabsDone}/3 client simulation labs`,
      },
    ],
  });

  registerComponent({
    id: 'architecture_holo_studio',
    name: 'Cloud Architecture Drafting & Holo Studio',
    stage: 6,
    wingId: 'architecture',
    roomName: 'Zero-Trust Security & BYOC Chamber',
    description: 'Equips the sky-level studio with multi-cloud topology displays and security threat-modeling desks.',
    prerequisiteIds: ['architecture_studio_shell', 'exterior_glass_cladding'],
    requirements: [
      {
        label: 'Solutions Architecture Weighted Mastery >= 60%',
        satisfied: wingMetrics.architecture.weightedProgress >= 60,
        current: Math.min(wingMetrics.architecture.weightedProgress, 60),
        target: 60,
        unit: '%',
        detail: `Architecture mastery: ${wingMetrics.architecture.weightedProgress}%`,
      },
      {
        label: 'Architecture Projects Production Ready >= 2',
        satisfied: archProjectsProd >= 2,
        current: Math.min(archProjectsProd, 2),
        target: 2,
        unit: 'projects',
        detail: `${archProjectsProd}/2 Architecture case studies`,
      },
    ],
  });

  registerComponent({
    id: 'consulting_boardroom',
    name: 'Executive Consulting Boardroom & Analytics Wall',
    stage: 6,
    wingId: 'consulting',
    roomName: 'FinOps & ROI Modeling Chamber',
    description: 'Furnishes panoramic executive boardrooms, ROI analytics screens, and governance review suites.',
    prerequisiteIds: ['consulting_suite_shell', 'campus_landscaping_lighting'],
    requirements: [
      {
        label: 'AI Consulting Weighted Mastery >= 60%',
        satisfied: wingMetrics.consulting.weightedProgress >= 60,
        current: Math.min(wingMetrics.consulting.weightedProgress, 60),
        target: 60,
        unit: '%',
        detail: `AI Consulting mastery: ${wingMetrics.consulting.weightedProgress}%`,
      },
      {
        label: 'Consulting Projects Completed >= 2',
        satisfied: consultingProjectsProd >= 2,
        current: Math.min(consultingProjectsProd, 2),
        target: 2,
        unit: 'projects',
        detail: `${consultingProjectsProd}/2 Consulting deliverables`,
      },
    ],
  });

  registerComponent({
    id: 'atrium_cert_gallery',
    name: 'Central Atrium Credential Monoliths',
    stage: 6,
    wingId: 'core',
    roomName: 'Atrium Achievement Gallery',
    description: 'Illuminates physical glass credential monoliths inside the main atrium showcasing verified professional certifications.',
    prerequisiteIds: ['campus_landscaping_lighting'],
    requirements: [
      {
        label: 'At least 1 Verified Professional / Vendor Certification Passed',
        satisfied: passedCertsCount >= 1,
        current: Math.min(passedCertsCount, 1),
        target: 1,
        unit: 'cert',
        detail: `${passedCertsCount}/1 verified pro certification (course badges do not count)`,
      },
      {
        label: 'Interview Questions at Confident / Mastered >= 20',
        satisfied: interviewsConfident >= 20,
        current: Math.min(interviewsConfident, 20),
        target: 20,
        unit: 'questions',
        detail: `${interviewsConfident}/20 technical & client interview questions mastered`,
      },
    ],
  });

  // ===== STAGE 7 — COMPLETE FDE HEADQUARTERS (STRICTLY EVIDENCE-GATED!) =====
  registerComponent({
    id: 'fde_command_spire',
    name: 'Crowned FDE Command Spire & Full Operations',
    stage: 7,
    wingId: 'core',
    roomName: 'FDE Command Spire',
    description:
      'Activates full architectural illumination across all 6 wings and the crowned FDE Spire. Awarded strictly for demonstrated engineering, production deployment, and client-facing mastery — never course completion alone.',
    prerequisiteIds: [
      'sde_workstations',
      'ai_research_equipment',
      'customer_demo_theatre',
      'architecture_holo_studio',
      'consulting_boardroom',
      'atrium_cert_gallery',
    ],
    requirements: [
      {
        label: 'ALL 20 Career Readiness Competencies Passing Min Gate (w/ Verified Evidence)',
        satisfied: readinessPassedCount === READINESS_COMPETENCIES.length,
        current: readinessPassedCount,
        target: READINESS_COMPETENCIES.length,
        unit: 'gates',
        detail: `${readinessPassedCount}/${READINESS_COMPETENCIES.length} evidence-backed readiness gates passed`,
      },
      {
        label: 'Production Projects Across Pillars (SDE>=3, AI>=4, MLOps>=2, Arch>=2, Consulting>=2)',
        satisfied:
          sdeProjectsProd >= 3 &&
          aiProjectsProd >= 4 &&
          mlopsProjectsProd >= 2 &&
          archProjectsProd >= 2 &&
          consultingProjectsProd >= 2,
        current:
          Math.min(sdeProjectsProd, 3) +
          Math.min(aiProjectsProd, 4) +
          Math.min(mlopsProjectsProd, 2) +
          Math.min(archProjectsProd, 2) +
          Math.min(consultingProjectsProd, 2),
        target: 13,
        unit: 'projects',
        detail: `SDE ${sdeProjectsProd}/3 · AI ${aiProjectsProd}/4 · MLOps ${mlopsProjectsProd}/2 · Arch ${archProjectsProd}/2 · Cons ${consultingProjectsProd}/2`,
      },
      {
        label: 'Flagship End-to-End Client Deployment Simulation & AI SaaS Completed',
        satisfied:
          isProjectProductionComplete(state.projects['proj-ai-12']?.status) &&
          isProjectProductionComplete(state.projects['proj-cons-05']?.status),
        current:
          (isProjectProductionComplete(state.projects['proj-ai-12']?.status) ? 1 : 0) +
          (isProjectProductionComplete(state.projects['proj-cons-05']?.status) ? 1 : 0),
        target: 2,
        unit: 'flagships',
        detail: 'Complete Production-Grade AI SaaS Platform + End-to-End Client Deployment Simulation',
      },
    ],
  });

  // Determine highest fully unlocked stage (0..7)
  let currentStage = 0;
  for (let s = 1; s <= 7; s++) {
    const info = CONSTRUCTION_STAGES[s];
    const stageComplete = info.requiredComponentIds.every((id) => components[id]?.unlocked);
    if (stageComplete) {
      currentStage = s;
    } else {
      break;
    }
  }

  const componentList = Object.values(components);
  const trackableComponents = componentList.filter((c) => c.stage > 0);
  const unlockedComponentsCount = trackableComponents.filter((c) => c.unlocked).length;
  const totalComponentsCount = trackableComponents.length;

  // Overall building completion % derived directly from component progress (0% at initial empty state!)
  const overallBuildingPercent =
    totalComponentsCount > 0
      ? Math.round(
          (trackableComponents.reduce((sum, c) => sum + c.progress, 0) / totalComponentsCount) * 1000
        ) / 10
      : 0;

  // Overall weighted curriculum % across all 371 skills
  let totalWeightedSkillScore = 0;
  let totalSkillWeight = 0;
  let completedSkills = 0;
  let inProgressSkills = 0;
  let remainingSkills = 0;
  let productionReadySkills = 0;
  let masteredSkills = 0;
  let estimatedRemainingHours = 0;

  for (const s of ALL_SKILLS) {
    const p = state.skills[s.id];
    const w = PRIORITY_WEIGHT[s.priority];
    totalSkillWeight += w;
    totalWeightedSkillScore += computeSkillScore(p) * w;
    if (!p || p.status === 'Not Started') {
      remainingSkills++;
      estimatedRemainingHours += s.estimatedHours;
    } else if (p.status === 'Production Ready') {
      completedSkills++;
      productionReadySkills++;
    } else if (p.status === 'Mastered') {
      completedSkills++;
      masteredSkills++;
    } else {
      inProgressSkills++;
      estimatedRemainingHours += s.estimatedHours * (p.status === 'Learning' ? 0.75 : p.status === 'Practicing' ? 0.45 : 0.2);
    }
  }

  const overallCurriculumPercent =
    totalSkillWeight > 0 ? Math.round((totalWeightedSkillScore / totalSkillWeight) * 1000) / 10 : 0;

  const isFdeCareerReady = components.fde_command_spire.unlocked;

  // Next locked components prioritized by earliest stage & prerequisites met
  const nextLockedComponents = trackableComponents
    .filter((c) => !c.unlocked)
    .sort((a, b) => {
      if (a.stage !== b.stage) return a.stage - b.stage;
      if (a.prerequisitesMet !== b.prerequisitesMet) return a.prerequisitesMet ? -1 : 1;
      return b.progress - a.progress;
    });

  // 11 Career Milestones from Section 9
  const milestones: CareerMilestoneEvaluation[] = [
    {
      id: 'ms-01',
      title: 'Programming Foundations Completed',
      description: 'Core Python, TS, DSA, OOP & Clean Code established.',
      wingId: 'sde',
      unlocked: countMatchingSkills(domainSkills('sde', ['A']), state, 'Implemented', 3) >= 10,
      progress: clamp01(countMatchingSkills(domainSkills('sde', ['A']), state, 'Implemented', 3) / 10),
      criteria: '10+ Programming Foundation skills at Implemented+ (Score >= 3)',
    },
    {
      id: 'ms-02',
      title: 'First Production API',
      description: 'Shipped Scalable REST API or Enterprise Auth platform with tests.',
      wingId: 'sde',
      unlocked:
        isProjectProductionComplete(state.projects['proj-sde-02']?.status) ||
        isProjectProductionComplete(state.projects['proj-sde-01']?.status) ||
        isProjectProductionComplete(state.projects['proj-sde-06']?.status),
      progress:
        isProjectProductionComplete(state.projects['proj-sde-02']?.status) ||
        isProjectProductionComplete(state.projects['proj-sde-01']?.status)
          ? 1
          : isProjectSubstantial(state.projects['proj-sde-02']?.status)
            ? 0.65
            : clamp01(countMatchingSkills(domainSkills('sde', ['B']), state, 'Implemented', 3) / 6),
      criteria: 'Scalable REST API / Multi-Tenant SaaS / Auth System at Production Ready',
    },
    {
      id: 'ms-03',
      title: 'First Cloud Deployment',
      description: 'Containerized IaC deployment running over live HTTPS/TLS.',
      wingId: 'sde',
      unlocked:
        isProjectProductionComplete(state.projects['proj-sde-08']?.status) ||
        isProjectProductionComplete(state.projects['proj-arch-01']?.status),
      progress: isProjectProductionComplete(state.projects['proj-sde-08']?.status)
        ? 1
        : clamp01(infraSkills.met.length / 5),
      criteria: 'Cloud-Native App or Enterprise Cloud Architecture at Production Ready',
    },
    {
      id: 'ms-04',
      title: 'First RAG System',
      description: 'Hybrid BM25+Vector RAG with reranking, ACLs, citations & evals.',
      wingId: 'ai',
      unlocked: isProjectProductionComplete(state.projects['proj-ai-01']?.status),
      progress: isProjectProductionComplete(state.projects['proj-ai-01']?.status)
        ? 1
        : clamp01(ragImplemented / 10),
      criteria: 'Production-Grade RAG System (proj-ai-01) at Production Ready',
    },
    {
      id: 'ms-05',
      title: 'First AI Agent',
      description: 'Stateful agent with durable checkpoints, HITL & evals.',
      wingId: 'ai',
      unlocked:
        isProjectProductionComplete(state.projects['proj-ai-04']?.status) ||
        state.labs['lab-ai-07']?.completed === true,
      progress: isProjectProductionComplete(state.projects['proj-ai-04']?.status)
        ? 1
        : state.labs['lab-ai-07']?.completed
          ? 1
          : clamp01(countMatchingSkills(domainSkills('ai', ['E']), state, 'Implemented', 3) / 8),
      criteria: 'Autonomous Workflow Agent (proj-ai-04) or Raw-Python ReAct Lab completed',
    },
    {
      id: 'ms-06',
      title: 'First MCP Server',
      description: 'Remote Streamable HTTP FastMCP server with OAuth 2.1 security.',
      wingId: 'ai',
      unlocked:
        isProjectProductionComplete(state.projects['proj-ai-05']?.status) ||
        state.labs['lab-ai-10']?.completed === true,
      progress: isProjectProductionComplete(state.projects['proj-ai-05']?.status)
        ? 1
        : clamp01(countMatchingSkills(domainSkills('ai', ['G']), state, 'Implemented', 3) / 8),
      criteria: 'MCP-Powered AI Assistant (proj-ai-05) or Custom FastMCP Lab completed',
    },
    {
      id: 'ms-07',
      title: 'First Multi-Agent System',
      description: 'Coordinated specialist agents with isolated context & guardrails.',
      wingId: 'ai',
      unlocked:
        isProjectProductionComplete(state.projects['proj-ai-03']?.status) ||
        isProjectProductionComplete(state.projects['proj-ai-06']?.status),
      progress:
        isProjectProductionComplete(state.projects['proj-ai-03']?.status) ||
        isProjectProductionComplete(state.projects['proj-ai-06']?.status)
          ? 1
          : clamp01(countMatchingSkills(domainSkills('ai', ['E', 'F']), state, 'Implemented', 3) / 14),
      criteria: 'Multi-Agent Research System or Multi-Agent Support Platform completed',
    },
    {
      id: 'ms-08',
      title: 'First Production AI Application',
      description: 'End-to-end multi-tenant AI SaaS with BYOK, metering & E2E tests.',
      wingId: 'ai',
      unlocked: isProjectProductionComplete(state.projects['proj-ai-12']?.status),
      progress: isProjectProductionComplete(state.projects['proj-ai-12']?.status)
        ? 1
        : clamp01(aiProjectsProd / 3),
      criteria: 'Production-Grade AI SaaS Platform (proj-ai-12) at Production Ready',
    },
    {
      id: 'ms-09',
      title: 'First Enterprise Architecture',
      description: 'CISO-ready Secure Enterprise AI C4, DFD, KMS/CMEK & 5 ADRs.',
      wingId: 'architecture',
      unlocked: isProjectProductionComplete(state.projects['proj-arch-03']?.status),
      progress: isProjectProductionComplete(state.projects['proj-arch-03']?.status)
        ? 1
        : clamp01(archImplemented / 10),
      criteria: 'Secure Enterprise AI Architecture (proj-arch-03) at Production Ready',
    },
    {
      id: 'ms-10',
      title: 'First Complete Client Deployment',
      description: 'Executed full Discovery -> PRR -> SEV1 RFO -> QBR -> Handoff pack.',
      wingId: 'customer',
      unlocked: isProjectProductionComplete(state.projects['proj-cons-05']?.status),
      progress: isProjectProductionComplete(state.projects['proj-cons-05']?.status)
        ? 1
        : clamp01(customerLabsDone / 4),
      criteria: 'End-to-End Client Deployment Simulation (proj-cons-05) completed',
    },
    {
      id: 'ms-11',
      title: 'FDE Career Ready',
      description: 'All 20 evidence-based readiness gates passed & Stage 7 HQ operational.',
      wingId: 'core',
      unlocked: isFdeCareerReady,
      progress: clamp01(readinessPassedCount / READINESS_COMPETENCIES.length),
      criteria: 'Stage 7 Complete Headquarters + 20/20 Evidence-Verified Readiness Gates',
    },
  ];

  return {
    currentStage,
    stageInfo: CONSTRUCTION_STAGES[currentStage],
    nextStageInfo: currentStage < 7 ? CONSTRUCTION_STAGES[currentStage + 1] : null,
    overallBuildingPercent,
    overallCurriculumPercent,
    components,
    componentList,
    unlockedComponentsCount,
    totalComponentsCount,
    nextLockedComponents,
    wingMetrics,
    milestones,
    readinessPassedCount,
    readinessTotalCount: READINESS_COMPETENCIES.length,
    isFdeCareerReady,
    readinessBlockers,
    totals: {
      totalSkills: ALL_SKILLS.length,
      completedSkills,
      inProgressSkills,
      remainingSkills,
      productionReadySkills,
      masteredSkills,
      projectsCompleted: totalProjectsProd,
      totalProjects: PROJECTS.length,
      certsPassed: passedCertsCount,
      activeCertsTotal: ACTIVE_CERTIFICATIONS.length,
      labsCompleted: totalLabsDone,
      totalLabs: PRACTICAL_LABS.length,
      interviewsMastered: interviewsConfident,
      totalInterviews: INTERVIEW_QUESTIONS.length,
      loggedHours,
      estimatedRemainingHours: Math.round(estimatedRemainingHours),
    },
  };
}

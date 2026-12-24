import type { SkillProgress, WingId } from '@/types/fde';
import {
  PILLAR_TO_WING,
  type AssessmentResult,
  type CodingProblem,
  type DocResource,
  type LabSubmission,
  type LearningModule,
  type MasteryUserState,
  type PracticalAssignment,
  type VideoResource,
} from '@/types/learning';
import { evaluateModuleGate, type ModuleGateEvaluation } from './completionGate';

export interface BuildingUnlockEvidence {
  entityType: 'module' | 'problem_set' | 'assignment' | 'assessment' | 'verification_gate';
  entityId: string;
  label: string;
  tier: 'learning_progress' | 'practice_progress' | 'engineering_mastery';
  wingId: WingId | 'core';
  verifiedAt: string;
}

export interface ThreeTierBuildingBridge {
  learningProgressPct: number; // Tier 1 -> Foundation & Site Work
  practiceProgressPct: number; // Tier 2 -> Structure & Internal Systems
  engineeringMasteryPct: number; // Tier 3 -> Finished Rooms & Equipment
  moduleGates: Record<string, ModuleGateEvaluation>;
  byWing: Record<
    WingId,
    {
      learningPct: number;
      practicePct: number;
      masteryPct: number;
      completedModules: number;
      practiceLockedModules: number;
      totalModules: number;
    }
  >;
  unlockedBy: BuildingUnlockEvidence[];
}

export function evaluateBuildingBridge(params: {
  modules: LearningModule[];
  videosByModule: Record<string, VideoResource[]>;
  docsByModule: Record<string, DocResource[]>;
  problemsByModule: Record<string, CodingProblem[]>;
  assignmentsByModule: Record<string, PracticalAssignment[]>;
  mastery: MasteryUserState;
}): ThreeTierBuildingBridge {
  const { modules, videosByModule, docsByModule, problemsByModule, assignmentsByModule, mastery } =
    params;

  const moduleGates: Record<string, ModuleGateEvaluation> = {};
  const unlockedBy: BuildingUnlockEvidence[] = [];

  const wingAcc: Record<
    WingId,
    { lSum: number; pSum: number; mSum: number; total: number; done: number; locked: number }
  > = {
    sde: { lSum: 0, pSum: 0, mSum: 0, total: 0, done: 0, locked: 0 },
    ai: { lSum: 0, pSum: 0, mSum: 0, total: 0, done: 0, locked: 0 },
    customer: { lSum: 0, pSum: 0, mSum: 0, total: 0, done: 0, locked: 0 },
    mlops: { lSum: 0, pSum: 0, mSum: 0, total: 0, done: 0, locked: 0 },
    architecture: { lSum: 0, pSum: 0, mSum: 0, total: 0, done: 0, locked: 0 },
    consulting: { lSum: 0, pSum: 0, mSum: 0, total: 0, done: 0, locked: 0 },
  };

  let totalL = 0;
  let totalP = 0;
  let totalM = 0;

  for (const mod of modules) {
    const gate = evaluateModuleGate({
      module: mod,
      videos: videosByModule[mod.id] || [],
      docs: docsByModule[mod.id] || [],
      problems: problemsByModule[mod.id] || [],
      assignments: assignmentsByModule[mod.id] || [],
      resourceProgress: mastery.resourceProgress,
      attempts: mastery.problemAttempts,
      submissions: mastery.labSubmissions,
      assessments: mastery.assessmentResults,
      notes: mastery.moduleNotes[mod.id] || '',
    });
    moduleGates[mod.id] = gate;

    const wing = PILLAR_TO_WING[mod.pillar];
    wingAcc[wing].lSum += gate.tier1LearningPct;
    wingAcc[wing].pSum += gate.tier2PracticePct;
    wingAcc[wing].mSum += gate.tier3MasteryPct;
    wingAcc[wing].total += 1;
    if (gate.status === 'completed') wingAcc[wing].done += 1;
    if (gate.status === 'practice_locked') wingAcc[wing].locked += 1;

    totalL += gate.tier1LearningPct;
    totalP += gate.tier2PracticePct;
    totalM += gate.tier3MasteryPct;

    if (gate.status === 'completed') {
      unlockedBy.push({
        entityType: 'module',
        entityId: mod.id,
        label: `Completed ${mod.skillName} (${mod.id}) -> ${wing.toUpperCase()} Mastery`,
        tier: 'engineering_mastery',
        wingId: wing,
        verifiedAt: new Date().toISOString(),
      });
    } else if (gate.problemsRequired > 0 && gate.problemsPassed >= gate.problemsRequired) {
      unlockedBy.push({
        entityType: 'problem_set',
        entityId: mod.id,
        label: `Solved ${gate.problemsPassed}/${gate.problemsRequired} problems in ${mod.skillName} -> Structural Frame`,
        tier: 'practice_progress',
        wingId: wing,
        verifiedAt: new Date().toISOString(),
      });
    } else if (gate.tier1LearningPct >= 80) {
      unlockedBy.push({
        entityType: 'module',
        entityId: mod.id,
        label: `Completed concepts & verified lessons for ${mod.skillName} -> Foundation`,
        tier: 'learning_progress',
        wingId: wing,
        verifiedAt: new Date().toISOString(),
      });
    }
  }

  for (const sub of Object.values(mastery.labSubmissions)) {
    if (sub.status === 'passed') {
      const mod = modules.find((m) => m.id === sub.moduleId);
      const wing: WingId | 'core' = mod ? PILLAR_TO_WING[mod.pillar] : 'core';
      unlockedBy.push({
        entityType: 'assignment',
        entityId: sub.assignmentId,
        label: `Passed Practical Assignment ${sub.assignmentId} (${sub.moduleId})`,
        tier: sub.deployedUrl ? 'engineering_mastery' : 'practice_progress',
        wingId: wing,
        verifiedAt: sub.submittedAt,
      });
    }
  }

  for (const gateSub of Object.values(mastery.verificationGates)) {
    if (gateSub.status === 'passed') {
      unlockedBy.push({
        entityType: 'verification_gate',
        entityId: gateSub.gateId,
        label: `Passed FDE Self-Rating Verification ${gateSub.gateId.toUpperCase()}`,
        tier: 'engineering_mastery',
        wingId: 'core',
        verifiedAt: gateSub.updatedAt,
      });
    }
  }

  const denom = Math.max(1, modules.length);
  const byWing = Object.fromEntries(
    (Object.keys(wingAcc) as WingId[]).map((w) => {
      const a = wingAcc[w];
      const d = Math.max(1, a.total);
      return [
        w,
        {
          learningPct: Math.round(a.lSum / d),
          practicePct: Math.round(a.pSum / d),
          masteryPct: Math.round(a.mSum / d),
          completedModules: a.done,
          practiceLockedModules: a.locked,
          totalModules: a.total,
        },
      ];
    })
  ) as ThreeTierBuildingBridge['byWing'];

  return {
    learningProgressPct: Math.round(totalL / denom),
    practiceProgressPct: Math.round(totalP / denom),
    engineeringMasteryPct: Math.round(totalM / denom),
    moduleGates,
    byWing,
    unlockedBy: unlockedBy.slice(0, 60),
  };
}

/**
 * Deterministically maps a module's Hard Completion Gate evaluation into the existing
 * SkillProgress record so the 3D headquarters upgrades smoothly without allowing videos
 * alone to unlock Production Ready / Mastered tiers.
 */
export function deriveSkillPatchFromGate(
  skillId: string,
  gate: ModuleGateEvaluation,
  existing: SkillProgress | undefined,
  latestSubmission?: LabSubmission,
  latestAssessment?: AssessmentResult,
  notes?: string
): Partial<SkillProgress> | null {
  if (gate.status === 'not_started') return null;

  const existingEvidence = existing?.evidenceLinks || [];
  const nextEvidence = Array.from(
    new Set(
      [
        ...existingEvidence,
        latestSubmission?.deployedUrl || '',
        latestSubmission?.documentUrl || '',
      ].filter(Boolean)
    )
  );
  const githubUrl = latestSubmission?.githubUrl || existing?.githubUrl;
  const mergedNotes =
    notes && notes.trim().length > (existing?.notes?.trim().length || 0)
      ? notes.trim()
      : existing?.notes || '';

  if (gate.status === 'completed') {
    const mastered =
      gate.hasProductionEvidence || (latestAssessment ? latestAssessment.scorePct >= 90 : false);
    return {
      skillId,
      status: mastered ? 'Mastered' : 'Production Ready',
      proficiency: mastered ? 5 : 4,
      githubUrl,
      evidenceLinks: nextEvidence,
      notes: mergedNotes || `Completed verified module ${gate.moduleId} (100% gate passed).`,
    };
  }

  // Practice/Assignments in progress (Tier 2) -> Practicing / Implemented
  if (gate.highestPassedAssignmentLevel >= 2 || gate.problemsPassed >= Math.max(1, Math.ceil(gate.problemsRequired * 0.5))) {
    const nextStatus =
      existing?.status === 'Production Ready' || existing?.status === 'Mastered'
        ? existing.status
        : 'Implemented';
    return {
      skillId,
      status: nextStatus,
      proficiency: Math.max(existing?.proficiency || 0, 3) as SkillProgress['proficiency'],
      githubUrl,
      evidenceLinks: nextEvidence,
      notes: mergedNotes,
    };
  }

  if (gate.problemsPassed > 0 || gate.highestPassedAssignmentLevel >= 1) {
    const nextStatus =
      existing?.status === 'Implemented' ||
      existing?.status === 'Production Ready' ||
      existing?.status === 'Mastered'
        ? existing.status
        : 'Practicing';
    return {
      skillId,
      status: nextStatus,
      proficiency: Math.max(existing?.proficiency || 0, 2) as SkillProgress['proficiency'],
      githubUrl,
      evidenceLinks: nextEvidence,
      notes: mergedNotes,
    };
  }

  // Videos/Docs/Concepts only (Tier 1) -> strictly capped at 'Learning' (Proficiency 1)
  const nextStatus =
    existing?.status && existing.status !== 'Not Started' ? existing.status : 'Learning';
  return {
    skillId,
    status: nextStatus,
    proficiency: Math.max(existing?.proficiency || 0, 1) as SkillProgress['proficiency'],
    notes: mergedNotes,
  };
}

import {
  CONCEPT_SECTION_KEYS,
  type AssessmentResult,
  type CodingProblem,
  type DocResource,
  type LabSubmission,
  type LearningModule,
  type PracticalAssignment,
  type ProblemAttempt,
  type ResourceProgress,
  type VideoResource,
} from '@/types/learning';

export type ModuleGateStatus = 'not_started' | 'in_progress' | 'practice_locked' | 'completed';

export interface ModuleGateEvaluation {
  moduleId: string;
  status: ModuleGateStatus;
  completionPct: number; // 0..100
  missingRequirements: string[];
  // Granular breakdowns for UI and 3D building bridge
  mandatoryResourcesTotal: number;
  mandatoryResourcesDone: number;
  conceptsTotal: number;
  conceptsDone: number;
  conceptsPct: number;
  problemsRequired: number;
  problemsPassed: number;
  passedByDifficulty: { easy: number; medium: number; hard: number };
  requiredByDifficulty: { easy: number; medium: number; hard: number };
  highestPassedAssignmentLevel: number;
  requiredAssignmentLevel: number;
  bestAssessmentScore: number | null;
  minAssessmentScore: number;
  hasRevisionNotes: boolean;
  hasProductionEvidence: boolean;
  tier1LearningPct: number; // 0..100
  tier2PracticePct: number; // 0..100
  tier3MasteryPct: number; // 0..100
}

export function getConceptKey(section: string, index: number): string {
  return `${section}:${index}`;
}

export function getAllConceptKeys(module: LearningModule): string[] {
  const keys: string[] = [];
  for (const section of CONCEPT_SECTION_KEYS) {
    const items = module.concepts[section] || [];
    items.forEach((_, idx) => keys.push(getConceptKey(section, idx)));
  }
  return keys;
}

export function evaluateModuleGate(params: {
  module: LearningModule;
  videos: VideoResource[];
  docs: DocResource[];
  problems: CodingProblem[];
  assignments: PracticalAssignment[];
  resourceProgress: Record<string, ResourceProgress>;
  attempts: ProblemAttempt[];
  submissions: Record<string, LabSubmission>;
  assessments: AssessmentResult[];
  notes: string;
}): ModuleGateEvaluation {
  const {
    module,
    videos,
    docs,
    problems,
    assignments,
    resourceProgress,
    attempts,
    submissions,
    assessments,
    notes,
  } = params;
  const rules = module.gateRules;

  // Safety Rule: unverified resources are NEVER mandatory
  const mandatoryVideos = videos.filter((v) => v.isMandatory && v.verification?.verified === true);
  const mandatoryDocs = docs.filter((d) => d.isMandatory && d.verification?.verified === true);

  const isDone = (type: 'video' | 'doc' | 'concept', id: string) =>
    Boolean(resourceProgress[`${module.id}:${type}:${id}`]?.completed);

  const mandatoryVideosDone = mandatoryVideos.filter((v) => isDone('video', v.id)).length;
  const mandatoryDocsDone = mandatoryDocs.filter((d) => isDone('doc', d.id)).length;
  const mandatoryResourcesTotal = mandatoryVideos.length + mandatoryDocs.length;
  const mandatoryResourcesDone = mandatoryVideosDone + mandatoryDocsDone;

  // Also check if user interacted with ANY optional resource (counts toward activity / not_started check)
  const anyResourceTouched =
    videos.some((v) => isDone('video', v.id)) || docs.some((d) => isDone('doc', d.id));

  // Concepts checklist
  const conceptKeys = getAllConceptKeys(module);
  const conceptsTotal = conceptKeys.length;
  const conceptsDone = conceptKeys.filter((k) => isDone('concept', k)).length;
  const conceptsPct = conceptsTotal > 0 ? Math.round((conceptsDone / conceptsTotal) * 100) : 100;

  // Coding problem progress (passed unique problems)
  const moduleAttempts = attempts.filter((a) => a.moduleId === module.id);
  const passedProblemIds = new Set(
    moduleAttempts.filter((a) => a.status === 'passed').map((a) => a.problemId)
  );
  const passedProblems = problems.filter((p) => passedProblemIds.has(p.id));
  const passedByDifficulty = {
    easy: passedProblems.filter((p) => p.difficulty === 'easy').length,
    medium: passedProblems.filter((p) => p.difficulty === 'medium').length,
    hard: passedProblems.filter((p) => p.difficulty === 'hard').length,
  };
  const requiredByDifficulty = rules.requiredProblemsByDifficulty || { easy: 0, medium: 0, hard: 0 };
  const problemsRequired = rules.requiredProblemsTotal;
  const problemsPassed = passedProblems.length;

  // Assignments & submissions
  const moduleSubmissions = assignments
    .map((a) => ({ assignment: a, submission: submissions[a.id] }))
    .filter((pair) => Boolean(pair.submission));

  const passedSubmissions = moduleSubmissions.filter((pair) => pair.submission?.status === 'passed');
  const highestPassedAssignmentLevel = passedSubmissions.reduce(
    (max, pair) => Math.max(max, pair.assignment.level),
    0
  );

  const hasValidEvidence = (sub: LabSubmission) =>
    Boolean(
      sub.githubUrl?.trim() ||
        sub.deployedUrl?.trim() ||
        sub.documentUrl?.trim() ||
        (sub.screenshotUrls && sub.screenshotUrls.length > 0)
    );

  const passedRequiredAssignment = passedSubmissions.some(
    ({ assignment, submission }) =>
      assignment.level >= rules.requireAssignmentLevelMin &&
      (!rules.requireDeploymentEvidence || Boolean(submission.deployedUrl?.trim())) &&
      (!rules.requireTechnicalDocs || Boolean(submission.documentUrl?.trim() || submission.githubUrl?.trim())) &&
      hasValidEvidence(submission)
  );

  const hasProductionEvidence = passedSubmissions.some(
    ({ assignment, submission }) => assignment.level >= 4 && hasValidEvidence(submission)
  );

  // Assessments
  const moduleAssessments = assessments.filter((a) => a.moduleId === module.id);
  const bestAssessmentScore =
    moduleAssessments.length > 0
      ? Math.max(...moduleAssessments.map((a) => a.scorePct))
      : null;
  const assessmentPassed =
    bestAssessmentScore !== null && bestAssessmentScore >= rules.minAssessmentScorePct;

  // Revision Notes
  const hasRevisionNotes = notes.trim().length >= 20;

  // Missing requirements list (human-readable exact blockers)
  const missingRequirements: string[] = [];

  if (rules.requireAllMandatoryResources && mandatoryResourcesDone < mandatoryResourcesTotal) {
    missingRequirements.push(
      `${mandatoryResourcesTotal - mandatoryResourcesDone}/${mandatoryResourcesTotal} verified mandatory videos/docs left`
    );
  }
  if (conceptsPct < rules.minConceptChecklistPct) {
    missingRequirements.push(
      `Concept checklist at ${conceptsPct}% (need ${rules.minConceptChecklistPct}%)`
    );
  }
  if (problemsRequired > 0) {
    const remainingTotal = Math.max(0, problemsRequired - problemsPassed);
    const remE = Math.max(0, requiredByDifficulty.easy - passedByDifficulty.easy);
    const remM = Math.max(0, requiredByDifficulty.medium - passedByDifficulty.medium);
    const remH = Math.max(0, requiredByDifficulty.hard - passedByDifficulty.hard);
    if (remainingTotal > 0 || remE > 0 || remM > 0 || remH > 0) {
      const splitParts: string[] = [];
      if (remE > 0) splitParts.push(`${remE} Easy`);
      if (remM > 0) splitParts.push(`${remM} Medium`);
      if (remH > 0) splitParts.push(`${remH} Hard`);
      const splitSuffix = splitParts.length > 0 ? ` (${splitParts.join(', ')} remaining)` : '';
      missingRequirements.push(
        `${problemsPassed}/${problemsRequired} coding problems solved${splitSuffix}`
      );
    }
  }
  if (assignments.length > 0 && !passedRequiredAssignment) {
    missingRequirements.push(
      `Level ${rules.requireAssignmentLevelMin}+ practical assignment not passed with evidence`
    );
  }
  if (!assessmentPassed) {
    missingRequirements.push(
      bestAssessmentScore === null
        ? `Assessment not passed yet (min ${rules.minAssessmentScorePct}%)`
        : `Assessment best score ${bestAssessmentScore}% (min ${rules.minAssessmentScorePct}%)`
    );
  }
  if (rules.requireRevisionNotes && !hasRevisionNotes) {
    missingRequirements.push('Personal study/revision notes required (>= 20 chars)');
  }

  // Deterministic 3-Tier Sub-Percentages
  const resourceRatio =
    mandatoryResourcesTotal > 0 ? mandatoryResourcesDone / mandatoryResourcesTotal : anyResourceTouched ? 1 : 0;
  const conceptRatio = conceptsTotal > 0 ? conceptsDone / conceptsTotal : 0;
  const quizRatio =
    bestAssessmentScore !== null ? Math.min(1, bestAssessmentScore / rules.minAssessmentScorePct) : 0;
  const tier1LearningPct = Math.round(((resourceRatio * 0.4 + conceptRatio * 0.35 + quizRatio * 0.25) || 0) * 100);

  const probRatio = problemsRequired > 0 ? Math.min(1, problemsPassed / problemsRequired) : 1;
  const l13Passed = passedSubmissions.some((p) => p.assignment.level >= 1) ? 1 : 0;
  const tier2PracticePct = Math.round(
    (problemsRequired > 0 ? probRatio * 0.65 + l13Passed * 0.35 : l13Passed) * 100
  );

  const masteryChecksTotal = 2 + (rules.requireRevisionNotes ? 1 : 0);
  const masteryChecksDone =
    (passedRequiredAssignment ? 1 : 0) +
    (assessmentPassed ? 1 : 0) +
    (rules.requireRevisionNotes && hasRevisionNotes ? 1 : 0);
  const tier3MasteryPct = Math.round((masteryChecksDone / masteryChecksTotal) * 100);

  // Overall completion percentage (strictly weighted; videos alone cap below 25%)
  const weightedPct = Math.round(
    tier1LearningPct * 0.3 + tier2PracticePct * 0.4 + tier3MasteryPct * 0.3
  );

  const hasAnyActivity =
    anyResourceTouched ||
    conceptsDone > 0 ||
    moduleAttempts.length > 0 ||
    moduleSubmissions.length > 0 ||
    moduleAssessments.length > 0 ||
    notes.trim().length > 0;

  let status: ModuleGateStatus;
  if (!hasAnyActivity) {
    status = 'not_started';
  } else if (missingRequirements.length === 0) {
    status = 'completed';
  } else {
    const resourcesDone =
      mandatoryResourcesTotal === 0 ? anyResourceTouched : mandatoryResourcesDone >= mandatoryResourcesTotal;
    const practiceMissing =
      (problemsRequired > 0 && problemsPassed < problemsRequired) ||
      (assignments.length > 0 && !passedRequiredAssignment);
    if (resourcesDone && practiceMissing) {
      status = 'practice_locked';
    } else {
      status = 'in_progress';
    }
  }

  return {
    moduleId: module.id,
    status,
    completionPct: status === 'completed' ? 100 : Math.min(99, weightedPct),
    missingRequirements,
    mandatoryResourcesTotal,
    mandatoryResourcesDone,
    conceptsTotal,
    conceptsDone,
    conceptsPct,
    problemsRequired,
    problemsPassed,
    passedByDifficulty,
    requiredByDifficulty,
    highestPassedAssignmentLevel,
    requiredAssignmentLevel: rules.requireAssignmentLevelMin,
    bestAssessmentScore,
    minAssessmentScore: rules.minAssessmentScorePct,
    hasRevisionNotes,
    hasProductionEvidence,
    tier1LearningPct,
    tier2PracticePct,
    tier3MasteryPct,
  };
}

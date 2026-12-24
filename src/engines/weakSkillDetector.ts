import type {
  AssessmentResult,
  CodingProblem,
  LabSubmission,
  LearningModule,
  ProblemAttempt,
  RevisionSchedule,
  WeakSkillRecord,
} from '@/types/learning';

export function detectWeakSkills(params: {
  userId: string;
  modules: LearningModule[];
  problems: CodingProblem[];
  attempts: ProblemAttempt[];
  submissions: Record<string, LabSubmission>;
  assessments: AssessmentResult[];
  revisionSchedules: Record<string, RevisionSchedule>;
  nowIso?: string;
}): WeakSkillRecord[] {
  const {
    userId,
    modules,
    problems,
    attempts,
    submissions,
    assessments,
    revisionSchedules,
    nowIso = new Date().toISOString(),
  } = params;

  const nowMs = new Date(nowIso).getTime();
  const problemsById = new Map(problems.map((p) => [p.id, p]));
  const modulesById = new Map(modules.map((m) => [m.id, m]));
  const records: WeakSkillRecord[] = [];
  const seenKey = new Set<string>();

  const pushUnique = (rec: WeakSkillRecord) => {
    const key = `${rec.moduleId}:${rec.triggerReason}`;
    if (seenKey.has(key)) return;
    seenKey.add(key);
    records.push(rec);
  };

  // 1. Repeated failures (>= 3 failed attempts on the same problem)
  const failsByProblem = new Map<string, ProblemAttempt[]>();
  for (const att of attempts) {
    if (att.status === 'failed') {
      const arr = failsByProblem.get(att.problemId) || [];
      arr.push(att);
      failsByProblem.set(att.problemId, arr);
    }
  }
  for (const [problemId, failedList] of failsByProblem.entries()) {
    const prob = problemsById.get(problemId);
    if (!prob) continue;
    const alreadyPassedLater = attempts.some(
      (a) =>
        a.problemId === problemId &&
        a.status === 'passed' &&
        new Date(a.createdAt).getTime() >
          Math.max(...failedList.map((f) => new Date(f.createdAt).getTime()))
    );
    if (failedList.length >= 3 && !alreadyPassedLater) {
      const concepts = prob.conceptsTested.slice(0, 2).join(', ') || prob.title;
      pushUnique({
        id: `weak-${prob.moduleId}-repeated-${problemId}`,
        userId,
        moduleId: prob.moduleId,
        triggerReason: 'repeated_failures',
        severity: 'high',
        recommendedAction: `Re-study "${concepts}" and re-attempt "${prob.title}" after reviewing the locked solution pattern.`,
        detectedAt: nowIso,
        resolvedAt: null,
      });
    }
  }

  // 2. Slow solving (avg solve time > 1.75 * estimatedMinutes on a module's problems)
  const attemptsByModule = new Map<string, ProblemAttempt[]>();
  for (const att of attempts) {
    if (att.timeTakenMinutes > 0) {
      const arr = attemptsByModule.get(att.moduleId) || [];
      arr.push(att);
      attemptsByModule.set(att.moduleId, arr);
    }
  }
  for (const [moduleId, modAttempts] of attemptsByModule.entries()) {
    if (modAttempts.length < 2) continue;
    let totalActual = 0;
    let totalExpected = 0;
    for (const a of modAttempts) {
      const p = problemsById.get(a.problemId);
      if (p && p.estimatedMinutes > 0) {
        totalActual += a.timeTakenMinutes;
        totalExpected += p.estimatedMinutes;
      }
    }
    if (totalExpected > 0 && totalActual > totalExpected * 1.75) {
      const mod = modulesById.get(moduleId);
      pushUnique({
        id: `weak-${moduleId}-slow`,
        userId,
        moduleId,
        triggerReason: 'slow_solving',
        severity: 'medium',
        recommendedAction: `Timed speed drill recommended for ${mod?.skillName || moduleId}: average solve time (${Math.round(totalActual / modAttempts.length)}m) exceeded 1.75× target.`,
        detectedAt: nowIso,
        resolvedAt: null,
      });
    }
  }

  // 3. Low assessment score (< 70% on latest assessment)
  const latestAssessmentByModule = new Map<string, AssessmentResult>();
  for (const res of assessments) {
    const prev = latestAssessmentByModule.get(res.moduleId);
    if (!prev || new Date(res.completedAt).getTime() >= new Date(prev.completedAt).getTime()) {
      latestAssessmentByModule.set(res.moduleId, res);
    }
  }
  for (const [moduleId, latest] of latestAssessmentByModule.entries()) {
    if (latest.scorePct < 70) {
      const tags = latest.weakTags.length > 0 ? latest.weakTags.join(', ') : 'core concepts';
      pushUnique({
        id: `weak-${moduleId}-assess`,
        userId,
        moduleId,
        triggerReason: 'low_assessment',
        severity: 'high',
        recommendedAction: `Assessment scored ${latest.scorePct}% (< 70%). Review ${tags} and retake the concept/code gate.`,
        detectedAt: latest.completedAt || nowIso,
        resolvedAt: null,
      });
    }
  }

  // 4. Missing production evidence (L1/L2 completed > 14 days ago without L3+ submission on coding_major/advanced)
  const fourteenDaysMs = 14 * 24 * 60 * 60 * 1000;
  for (const mod of modules) {
    if (mod.gateRules.requireAssignmentLevelMin < 3) continue;
    const modSubs = Object.values(submissions).filter((s) => s.moduleId === mod.id);
    if (modSubs.length === 0) continue;
    const hasPassedL3Plus = modSubs.some((s) => s.status === 'passed' && Boolean(s.githubUrl || s.deployedUrl));
    if (hasPassedL3Plus) continue;
    const earliest = Math.min(...modSubs.map((s) => new Date(s.submittedAt).getTime()));
    if (Number.isFinite(earliest) && nowMs - earliest > fourteenDaysMs) {
      pushUnique({
        id: `weak-${mod.id}-prod-evidence`,
        userId,
        moduleId: mod.id,
        triggerReason: 'missing_production_evidence',
        severity: 'medium',
        recommendedAction: `Ship a Level ${mod.gateRules.requireAssignmentLevelMin}+ assignment with GitHub/deployed proof for ${mod.skillName}.`,
        detectedAt: nowIso,
        resolvedAt: null,
      });
    }
  }

  // 5. Failed revision schedules (dropped back to step 0 with overdue status after a review)
  for (const sched of Object.values(revisionSchedules)) {
    if (sched.lastReviewedAt && sched.consecutivePasses === 0 && sched.intervalStep === 0 && sched.status !== 'mastered') {
      const mod = modulesById.get(sched.moduleId);
      pushUnique({
        id: `weak-${sched.moduleId}-revision`,
        userId,
        moduleId: sched.moduleId,
        triggerReason: 'failed_revision',
        severity: 'high',
        recommendedAction: `Targeted spaced-repetition review failed on ${mod?.skillName || sched.moduleId}; re-check failed concepts and 2 medium problems.`,
        detectedAt: sched.lastReviewedAt,
        resolvedAt: null,
      });
    }
  }

  return records;
}

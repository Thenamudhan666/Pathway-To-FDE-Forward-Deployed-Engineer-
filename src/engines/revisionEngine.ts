import type { RevisionSchedule, WeakSkillRecord, WeeklyLearningTask } from '@/types/learning';

export const REVISION_INTERVALS = [1, 3, 7, 14, 30] as const;

function addDaysIso(baseIso: string, days: number): string {
  const dt = new Date(baseIso);
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString();
}

export function createInitialRevisionSchedule(
  userId: string,
  moduleId: string,
  nowIso: string = new Date().toISOString()
): RevisionSchedule {
  return {
    id: `rev-${moduleId}`,
    userId,
    moduleId,
    intervalStep: 0,
    intervalDays: REVISION_INTERVALS[0],
    nextDueAt: addDaysIso(nowIso, REVISION_INTERVALS[0]),
    lastReviewedAt: null,
    consecutivePasses: 0,
    status: 'scheduled',
  };
}

export function classifyRevisionStatus(
  schedule: RevisionSchedule,
  nowIso: string = new Date().toISOString()
): RevisionSchedule['status'] {
  if (schedule.status === 'mastered') return 'mastered';
  const now = new Date(nowIso);
  const due = new Date(schedule.nextDueAt);

  const nowDay = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const dueDay = Date.UTC(due.getUTCFullYear(), due.getUTCMonth(), due.getUTCDate());

  if (dueDay < nowDay) return 'overdue';
  if (dueDay === nowDay) return 'due';
  return 'scheduled';
}

export interface RevisionOutcomeResult {
  schedule: RevisionSchedule;
  passed: boolean;
  weakSkill?: WeakSkillRecord;
  targetedTask?: WeeklyLearningTask;
}

export function recordRevisionOutcome(params: {
  schedule: RevisionSchedule;
  scorePct: number;
  failedSubConcept?: string;
  currentWeek?: number;
  nowIso?: string;
}): RevisionOutcomeResult {
  const {
    schedule,
    scorePct,
    failedSubConcept,
    currentWeek = 1,
    nowIso = new Date().toISOString(),
  } = params;

  if (scorePct >= 80) {
    if (schedule.intervalStep >= 4) {
      return {
        passed: true,
        schedule: {
          ...schedule,
          intervalStep: 4,
          intervalDays: REVISION_INTERVALS[4],
          lastReviewedAt: nowIso,
          consecutivePasses: schedule.consecutivePasses + 1,
          status: 'mastered',
        },
      };
    }

    const nextStep = Math.min(4, schedule.intervalStep + 1) as 0 | 1 | 2 | 3 | 4;
    const nextDays = REVISION_INTERVALS[nextStep];
    return {
      passed: true,
      schedule: {
        ...schedule,
        intervalStep: nextStep,
        intervalDays: nextDays,
        nextDueAt: addDaysIso(nowIso, nextDays),
        lastReviewedAt: nowIso,
        consecutivePasses: schedule.consecutivePasses + 1,
        status: 'scheduled',
      },
    };
  }

  // Failed revision (< 80%): drop step back by 2 (min 0 = 1 day), log WeakSkillRecord & inject targeted task
  const droppedStep = Math.max(0, schedule.intervalStep - 2) as 0 | 1 | 2 | 3 | 4;
  const droppedDays = REVISION_INTERVALS[droppedStep];
  const focusTopic = failedSubConcept?.trim() || 'missed concepts';

  const updated: RevisionSchedule = {
    ...schedule,
    intervalStep: droppedStep,
    intervalDays: droppedDays,
    nextDueAt: addDaysIso(nowIso, droppedDays),
    lastReviewedAt: nowIso,
    consecutivePasses: 0,
    status: 'scheduled',
  };

  const weakSkill: WeakSkillRecord = {
    id: `weak-${schedule.moduleId}-rev-${Date.now()}`,
    userId: schedule.userId,
    moduleId: schedule.moduleId,
    triggerReason: 'failed_revision',
    severity: 'high',
    recommendedAction: `Targeted revision needed for ${schedule.moduleId} (${focusTopic}) after scoring ${scorePct}% on spaced review.`,
    detectedAt: nowIso,
    resolvedAt: null,
  };

  const targetedTask: WeeklyLearningTask = {
    id: `task-rev-${schedule.moduleId}-${Date.now()}`,
    weekNumber: Math.max(1, Math.min(52, currentWeek)),
    moduleId: schedule.moduleId,
    taskType: 'revision',
    title: `Targeted Revision (${schedule.moduleId}): ${focusTopic}`,
    targetEntityId: schedule.moduleId,
    expectedHours: 1,
    actualHours: 0,
    isMandatory: true,
    completed: false,
  };

  return {
    passed: false,
    schedule: updated,
    weakSkill,
    targetedTask,
  };
}

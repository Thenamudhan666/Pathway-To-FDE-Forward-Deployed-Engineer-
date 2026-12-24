import type { WeeklyLearningTask } from '@/types/learning';

export interface WeekCompletionCheck {
  allowed: boolean;
  unfinishedMandatory: WeeklyLearningTask[];
  completedCount: number;
  totalCount: number;
  expectedHours: number;
  actualHours: number;
}

export function checkWeekCompletion(
  tasks: WeeklyLearningTask[],
  weekNumber: number
): WeekCompletionCheck {
  const weekTasks = tasks.filter((t) => t.weekNumber === weekNumber);
  const unfinishedMandatory = weekTasks.filter((t) => t.isMandatory && !t.completed);
  const completedCount = weekTasks.filter((t) => t.completed).length;
  const expectedHours = weekTasks.reduce((sum, t) => sum + (t.expectedHours || 0), 0);
  const actualHours = weekTasks.reduce((sum, t) => sum + (t.actualHours || 0), 0);

  return {
    allowed: unfinishedMandatory.length === 0,
    unfinishedMandatory,
    completedCount,
    totalCount: weekTasks.length,
    expectedHours: Math.round(expectedHours * 10) / 10,
    actualHours: Math.round(actualHours * 10) / 10,
  };
}

/**
 * Moves incomplete mandatory tasks from weeks strictly before `currentWeek` forward into
 * `currentWeek..52` respecting `availableHoursPerWeek`, preserving `rolledOverFromWeek`
 * and NEVER deleting incomplete tasks.
 */
export function rescheduleBehindTasks(
  tasks: WeeklyLearningTask[],
  currentWeek: number,
  availableHoursPerWeek: number
): { tasks: WeeklyLearningTask[]; movedCount: number } {
  const clampedCurrent = Math.max(1, Math.min(52, currentWeek));
  const capacity = Math.max(4, availableHoursPerWeek || 20);

  const behindIncomplete = tasks.filter(
    (t) => t.weekNumber < clampedCurrent && t.isMandatory && !t.completed
  );
  if (behindIncomplete.length === 0) {
    return { tasks: [...tasks], movedCount: 0 };
  }

  const behindIds = new Set(behindIncomplete.map((t) => t.id));
  const hoursByWeek = new Map<number, number>();
  for (const t of tasks) {
    if (!behindIds.has(t.id) && !t.completed) {
      hoursByWeek.set(t.weekNumber, (hoursByWeek.get(t.weekNumber) || 0) + t.expectedHours);
    }
  }

  const rescheduledById = new Map<string, WeeklyLearningTask>();
  for (const task of behindIncomplete) {
    let targetWeek = clampedCurrent;
    while (targetWeek < 52 && (hoursByWeek.get(targetWeek) || 0) + task.expectedHours > capacity) {
      targetWeek++;
    }
    hoursByWeek.set(targetWeek, (hoursByWeek.get(targetWeek) || 0) + task.expectedHours);
    rescheduledById.set(task.id, {
      ...task,
      weekNumber: targetWeek,
      rolledOverFromWeek: task.rolledOverFromWeek ?? task.weekNumber,
    });
  }

  const nextTasks = tasks.map((t) => rescheduledById.get(t.id) || t);
  return { tasks: nextTasks, movedCount: behindIncomplete.length };
}

import { describe, expect, it } from 'vitest';
import {
  AI_SKILLS,
  ALL_SKILLS,
  ARCHITECTURE_SKILLS,
  CONSULTING_SKILLS,
  CUSTOMER_SKILLS,
  MLOPS_SKILLS,
  SDE_SKILLS,
} from '@/data/skills';
import { PROJECTS } from '@/data/projects';
import { ACTIVE_CERTIFICATIONS, RETIRED_CERTIFICATIONS } from '@/data/certifications';
import { INTERVIEW_QUESTIONS, PRACTICAL_LABS } from '@/data/labsAndInterviews';
import {
  LEARNING_RESOURCES,
  READINESS_COMPETENCIES,
  TOOLS_LIBRARY,
  WEEKLY_PLAN,
} from '@/data/readinessAndPlan';
import { createEmptyCareerState } from '@/services/storageAdapter';
import { evaluateConstruction } from '@/engine/constructionEngine';
import { useCareerStore } from '@/store/useCareerStore';
import {
  ALL_ASSIGNMENTS,
  ALL_DOCS,
  ALL_MODULES,
  ALL_PROBLEMS,
  ALL_VIDEOS,
  ASSIGNMENTS_BY_MODULE,
  DOCS_BY_MODULE,
  MODULES_BY_ID,
  PROBLEMS_BY_MODULE,
  VIDEOS_BY_MODULE,
} from '@/data/seeds/seedLoader';
import { evaluateModuleGate, getAllConceptKeys } from '@/engines/completionGate';
import { detectWeakSkills } from '@/engines/weakSkillDetector';
import {
  createInitialRevisionSchedule,
  recordRevisionOutcome,
} from '@/engines/revisionEngine';
import { checkWeekCompletion, rescheduleBehindTasks } from '@/engines/weeklyScheduler';
import { deriveSkillPatchFromGate } from '@/engines/buildingBridge';
import type {
  AssessmentResult,
  LabSubmission,
  ProblemAttempt,
  ResourceProgress,
  WeeklyLearningTask,
} from '@/types/learning';

describe('PDF Curriculum & Reference Database Integrity', () => {
  it('imports exact skill counts across all 6 competency wings with unique IDs', () => {
    expect(SDE_SKILLS.length).toBe(89);
    expect(AI_SKILLS.length).toBe(169);
    expect(CUSTOMER_SKILLS.length).toBe(55);
    expect(MLOPS_SKILLS.length).toBe(23);
    expect(ARCHITECTURE_SKILLS.length).toBe(20);
    expect(CONSULTING_SKILLS.length).toBe(15);
    expect(ALL_SKILLS.length).toBe(371);

    const uniqueIds = new Set(ALL_SKILLS.map((s) => s.id));
    expect(uniqueIds.size).toBe(371);
  });

  it('imports all 37 production projects across 5 categories', () => {
    expect(PROJECTS.length).toBe(37);
    expect(PROJECTS.filter((p) => p.category === 'SDE').length).toBe(9);
    expect(PROJECTS.filter((p) => p.category === 'AI Solutionist').length).toBe(12);
    expect(PROJECTS.filter((p) => p.category === 'MLOps').length).toBe(6);
    expect(PROJECTS.filter((p) => p.category === 'Solutions Architecture').length).toBe(5);
    expect(PROJECTS.filter((p) => p.category === 'Consulting').length).toBe(5);
  });

  it('imports verified 2026 certifications, labs, interviews, readiness & 52-week plan', () => {
    expect(ACTIVE_CERTIFICATIONS.length).toBe(24);
    expect(RETIRED_CERTIFICATIONS.length).toBe(6);
    expect(PRACTICAL_LABS.length).toBeGreaterThanOrEqual(40);
    expect(INTERVIEW_QUESTIONS.length).toBeGreaterThanOrEqual(55);
    expect(READINESS_COMPETENCIES.length).toBe(20);
    expect(WEEKLY_PLAN.length).toBe(52);
    expect(TOOLS_LIBRARY.length).toBeGreaterThanOrEqual(60);
    expect(LEARNING_RESOURCES.length).toBeGreaterThanOrEqual(60);
  });
});

describe('Weighted Construction Progress & Evidence-Gated Readiness Engine', () => {
  it('starts strictly at Stage 0 Empty Construction Site with zero artificial progress', () => {
    const empty = createEmptyCareerState();
    const eval0 = evaluateConstruction(empty);

    expect(eval0.currentStage).toBe(0);
    expect(eval0.stageInfo.tagline).toBe('Every great engineer starts with a foundation.');
    expect(eval0.overallBuildingPercent).toBe(0);
    expect(eval0.overallCurriculumPercent).toBe(0);
    expect(eval0.unlockedComponentsCount).toBe(0);
    expect(eval0.isFdeCareerReady).toBe(false);
  });

  it('advances from Stage 0 to Stage 1 Foundation when foundational skills & first lab are completed', () => {
    const st = createEmptyCareerState();
    const now = new Date().toISOString();
    // 6 SDE Programming Foundations at Practicing (score 2)
    for (const id of ['sde-a-01', 'sde-a-02', 'sde-a-04', 'sde-a-06', 'sde-a-07', 'sde-a-12']) {
      st.skills[id] = {
        skillId: id,
        status: 'Practicing',
        proficiency: 2,
        evidenceLinks: [],
        notes: 'Built typed CLI and DSA sets',
        updatedAt: now,
      };
    }
    // 3 SQL/Postgres/Git foundations
    for (const id of ['sde-c-05', 'sde-c-01', 'sde-f-01']) {
      st.skills[id] = {
        skillId: id,
        status: 'Learning',
        proficiency: 1,
        evidenceLinks: [],
        notes: '',
        updatedAt: now,
      };
    }
    // 2 Math foundations
    for (const id of ['ai-a-01', 'ai-a-03']) {
      st.skills[id] = {
        skillId: id,
        status: 'Learning',
        proficiency: 1,
        evidenceLinks: [],
        notes: '',
        updatedAt: now,
      };
    }
    // First Practical Lab completed
    st.labs['lab-sde-01'] = {
      labId: 'lab-sde-01',
      completed: true,
      checkedItems: [0, 1, 2, 3],
      evidenceUrl: 'https://github.com/test/lab1',
      timeSpentMinutes: 85,
      notes: 'Passed mypy strict',
      updatedAt: now,
    };

    const eval1 = evaluateConstruction(st);
    expect(eval1.components.excavation_footings.unlocked).toBe(true);
    expect(eval1.components.foundation_slab.unlocked).toBe(true);
    expect(eval1.components.rebar_core.unlocked).toBe(true);
    expect(eval1.currentStage).toBe(1);
    expect(eval1.overallBuildingPercent).toBeGreaterThan(0);
  });

  it('refuses to award Stage 7 or FDE Ready from skills alone without projects, certs & 20-gate evidence', () => {
    const st = createEmptyCareerState();
    const now = new Date().toISOString();
    for (const sk of ALL_SKILLS) {
      st.skills[sk.id] = {
        skillId: sk.id,
        status: 'Mastered',
        proficiency: 5,
        githubUrl: 'https://github.com/example/evidence',
        evidenceLinks: [],
        notes: 'Verified implementation with tests',
        updatedAt: now,
      };
    }
    const evalCoursesOnly = evaluateConstruction(st);
    expect(evalCoursesOnly.currentStage).toBeLessThan(7);
    expect(evalCoursesOnly.isFdeCareerReady).toBe(false);
    expect(evalCoursesOnly.components.fde_command_spire.unlocked).toBe(false);
  });

  it('unlocks Stage 7 Complete FDE Headquarters when skills, projects, labs, cert & all 20 evidence gates pass', () => {
    const st = createEmptyCareerState();
    const now = new Date().toISOString();

    for (const sk of ALL_SKILLS) {
      st.skills[sk.id] = {
        skillId: sk.id,
        status: 'Mastered',
        proficiency: 5,
        githubUrl: 'https://github.com/fde/verified-repo',
        evidenceLinks: ['https://prod.fde.example'],
        notes: 'Production deployment verified with automated evals & monitoring.',
        updatedAt: now,
      };
    }
    for (const pr of PROJECTS) {
      st.projects[pr.id] = {
        projectId: pr.id,
        status: 'Completed',
        completedStages: [0, 1, 2, 3, 4],
        productionChecklist: {},
        githubUrl: 'https://github.com/fde/proj',
        liveUrl: 'https://proj.fde.example',
        notes: 'Live in production',
        updatedAt: now,
      };
    }
    for (const lab of PRACTICAL_LABS) {
      st.labs[lab.id] = {
        labId: lab.id,
        completed: true,
        checkedItems: [0, 1, 2, 3],
        evidenceUrl: 'https://github.com/fde/lab',
        timeSpentMinutes: 60,
        notes: 'All checks passed',
        updatedAt: now,
      };
    }
    for (const q of INTERVIEW_QUESTIONS.slice(0, 25)) {
      st.interviews[q.id] = {
        questionId: q.id,
        status: 'Mastered',
        practiceCount: 2,
        notes: 'Practiced timed',
        updatedAt: now,
      };
    }
    st.certifications['cert-aws-saa'] = {
      certId: 'cert-aws-saa',
      status: 'Passed',
      confirmedPassed: true,
      passedDate: '2026-12-20',
      notes: 'Official pass verified',
      updatedAt: now,
    };
    for (const rc of READINESS_COMPETENCIES) {
      st.readiness[rc.id] = {
        competencyId: rc.id,
        score: 5,
        evidenceSummary: 'Verified live production repo, load tests, and client presentation artifacts.',
        evidenceLinks: ['https://github.com/fde/proof'],
        verifiedBySelfAudit: true,
        updatedAt: now,
      };
    }

    const evalFull = evaluateConstruction(st);
    expect(evalFull.currentStage).toBe(7);
    expect(evalFull.overallBuildingPercent).toBe(100);
    expect(evalFull.isFdeCareerReady).toBe(true);
    expect(evalFull.components.fde_command_spire.unlocked).toBe(true);
    expect(evalFull.milestones.every((m) => m.unlocked)).toBe(true);
  });
});

describe('Live Construction Work Telemetry & Final Look Navigation', () => {
  it('records active construction work on progress updates and clears cleanly on reset', async () => {
    await useCareerStore.getState().resetProgress();

    const initial = useCareerStore.getState();
    expect(initial.evaluation.currentStage).toBe(0);
    expect(initial.evaluation.overallBuildingPercent).toBe(0);
    expect(initial.activeConstructionWork).toBeNull();
    expect(initial.pendingFocusTarget).toBeNull();
    expect(initial.pendingFinalLook).toBe(false);

    await useCareerStore.getState().updateSkill('sde-a-01', {
      status: 'Practicing',
      proficiency: 2,
      notes: 'Built typed Python CLI with pytest coverage',
    });

    const afterSkill = useCareerStore.getState();
    expect(afterSkill.activeConstructionWork).not.toBeNull();
    expect(afterSkill.activeConstructionWork?.wingId).toBe('sde');
    expect(afterSkill.activeConstructionWork?.sourceType).toBe('skill');
    expect(afterSkill.activeConstructionWork?.nextWingPct).toBeGreaterThan(
      afterSkill.activeConstructionWork?.prevWingPct ?? 0
    );
    expect(afterSkill.activeConstructionWork?.actionLabel.length).toBeGreaterThan(10);
    expect(afterSkill.activeConstructionWork?.nextTargetName.length).toBeGreaterThan(0);

    // One-shot focus & final look handoff tokens
    useCareerStore.getState().requestFocusOnSite('sde');
    expect(useCareerStore.getState().consumePendingFocusTarget()).toBe('sde');
    expect(useCareerStore.getState().consumePendingFocusTarget()).toBeNull();

    useCareerStore.getState().requestFinalLook();
    expect(useCareerStore.getState().consumePendingFinalLook()).toBe(true);
    expect(useCareerStore.getState().consumePendingFinalLook()).toBe(false);

    // Reset restores clean Stage 0 empty site
    await useCareerStore.getState().resetProgress();
    const afterReset = useCareerStore.getState();
    expect(afterReset.evaluation.currentStage).toBe(0);
    expect(afterReset.evaluation.overallBuildingPercent).toBe(0);
    expect(afterReset.activeConstructionWork).toBeNull();
  });
});

describe('Learning, Practice & Engineering Mastery Engine (29 Verified Batches)', () => {
  it('loads all 371 modules, exact pillar counts, 390 coding problems, 747 assignments & enforces safety invariant', () => {
    expect(ALL_MODULES.length).toBe(371);
    expect(ALL_MODULES.filter((m) => m.pillar === 'sde').length).toBe(89);
    expect(ALL_MODULES.filter((m) => m.pillar === 'ai_solutionist').length).toBe(169);
    expect(ALL_MODULES.filter((m) => m.pillar === 'customer_facing').length).toBe(55);
    expect(ALL_MODULES.filter((m) => m.pillar === 'ai_systems_mlops').length).toBe(23);
    expect(ALL_MODULES.filter((m) => m.pillar === 'solutions_architecture').length).toBe(20);
    expect(ALL_MODULES.filter((m) => m.pillar === 'ai_consulting').length).toBe(15);

    // Every coding_major module has exact 20 problems (8E / 8M / 4H)
    for (const id of ['SDE-A01', 'SDE-A02', 'SDE-A06', 'SDE-A07', 'SDE-C05']) {
      const probs = PROBLEMS_BY_MODULE[id] || [];
      expect(probs.length).toBe(20);
      expect(probs.filter((p) => p.difficulty === 'easy').length).toBe(8);
      expect(probs.filter((p) => p.difficulty === 'medium').length).toBe(8);
      expect(probs.filter((p) => p.difficulty === 'hard').length).toBe(4);
    }

    expect(ALL_PROBLEMS.length).toBe(390);
    expect(ALL_ASSIGNMENTS.length).toBe(747);

    // Safety invariant: ZERO unverified videos or docs may ever be mandatory
    const badVideos = ALL_VIDEOS.filter((v) => v.isMandatory && v.verification?.verified !== true);
    const badDocs = ALL_DOCS.filter((d) => d.isMandatory && d.verification?.verified !== true);
    expect(badVideos.length).toBe(0);
    expect(badDocs.length).toBe(0);
  });

  it('Hard Completion Gate blocks completing a module from watching videos & reading docs alone', () => {
    const mod = MODULES_BY_ID['SDE-A01'];
    const videos = VIDEOS_BY_MODULE['SDE-A01'];
    const docs = DOCS_BY_MODULE['SDE-A01'];
    const problems = PROBLEMS_BY_MODULE['SDE-A01'];
    const assignments = ASSIGNMENTS_BY_MODULE['SDE-A01'];

    const resProg: Record<string, ResourceProgress> = {};
    for (const v of videos) {
      resProg[`SDE-A01:video:${v.id}`] = {
        id: `SDE-A01:video:${v.id}`,
        userId: 'u1',
        moduleId: 'SDE-A01',
        resourceType: 'video',
        resourceId: v.id,
        completed: true,
        minutesSpent: 60,
        completedAt: new Date().toISOString(),
      };
    }
    for (const d of docs) {
      resProg[`SDE-A01:doc:${d.id}`] = {
        id: `SDE-A01:doc:${d.id}`,
        userId: 'u1',
        moduleId: 'SDE-A01',
        resourceType: 'doc',
        resourceId: d.id,
        completed: true,
        minutesSpent: 30,
        completedAt: new Date().toISOString(),
      };
    }
    for (const ck of getAllConceptKeys(mod)) {
      resProg[`SDE-A01:concept:${ck}`] = {
        id: `SDE-A01:concept:${ck}`,
        userId: 'u1',
        moduleId: 'SDE-A01',
        resourceType: 'concept',
        resourceId: ck,
        completed: true,
        minutesSpent: 5,
        completedAt: new Date().toISOString(),
      };
    }

    const videosOnly = evaluateModuleGate({
      module: mod,
      videos,
      docs,
      problems,
      assignments,
      resourceProgress: resProg,
      attempts: [],
      submissions: {},
      assessments: [],
      notes: '',
    });

    expect(videosOnly.status).toBe('practice_locked');
    expect(videosOnly.completionPct).toBeLessThan(40);
    expect(videosOnly.missingRequirements.length).toBeGreaterThanOrEqual(4);

    // Building bridge caps videos-only skill at 'Learning' (Proficiency 1)
    const patchOnly = deriveSkillPatchFromGate('sde-a-01', videosOnly, undefined);
    expect(patchOnly?.status).toBe('Learning');
    expect(patchOnly?.proficiency).toBe(1);

    // Now pass all 20 coding problems, Level 3+ assignment with evidence, 90% quiz, and >=20-char notes
    const now = new Date().toISOString();
    const attempts: ProblemAttempt[] = problems.map((p, i) => ({
      id: `att-${i}`,
      userId: 'u1',
      problemId: p.id,
      moduleId: 'SDE-A01',
      attemptNumber: 1,
      status: 'passed',
      timeTakenMinutes: p.estimatedMinutes,
      userComplexityAnswer: 'O(n) time, O(n) space',
      personalNotes: 'Solved cleanly',
      createdAt: now,
    }));
    const targetAss = assignments.find((a) => a.level >= mod.gateRules.requireAssignmentLevelMin)!;
    const submissions: Record<string, LabSubmission> = {
      [targetAss.id]: {
        id: `sub-${targetAss.id}`,
        userId: 'u1',
        assignmentId: targetAss.id,
        moduleId: 'SDE-A01',
        githubUrl: 'https://github.com/fde/sde-a01-lab',
        screenshotUrls: [],
        notes: 'Full pytest coverage and type checks passed',
        rubricScores: { Correctness: 100 },
        totalScorePct: 95,
        status: 'passed',
        submittedAt: now,
      },
    };
    const assessments: AssessmentResult[] = [
      {
        id: 'ass-1',
        userId: 'u1',
        moduleId: 'SDE-A01',
        assessmentType: 'concept_quiz',
        scorePct: 92,
        passed: true,
        weakTags: [],
        feedbackNotes: 'Passed concept & edge-case check',
        completedAt: now,
      },
    ];

    const fullGate = evaluateModuleGate({
      module: mod,
      videos,
      docs,
      problems,
      assignments,
      resourceProgress: resProg,
      attempts,
      submissions,
      assessments,
      notes: 'Python fundamentals, typing, generators, and error handling verified with pytest.',
    });

    expect(fullGate.status).toBe('completed');
    expect(fullGate.completionPct).toBe(100);
    expect(fullGate.missingRequirements.length).toBe(0);

    const patchFull = deriveSkillPatchFromGate(
      'sde-a-01',
      fullGate,
      undefined,
      submissions[targetAss.id],
      assessments[0],
      'Python fundamentals verified'
    );
    expect(patchFull?.status).toBe('Mastered');
    expect(patchFull?.proficiency).toBe(5);
  });

  it('Weak Skill Detector flags repeated failures, slow solving, and low assessments', () => {
    const mod = MODULES_BY_ID['SDE-A01'];
    const p1 = PROBLEMS_BY_MODULE['SDE-A01'][0];
    const p2 = PROBLEMS_BY_MODULE['SDE-A01'][1];
    const now = new Date().toISOString();

    const weak = detectWeakSkills({
      userId: 'u1',
      modules: [mod],
      problems: [p1, p2],
      attempts: [
        { id: 'a1', userId: 'u1', problemId: p1.id, moduleId: 'SDE-A01', attemptNumber: 1, status: 'failed', timeTakenMinutes: p1.estimatedMinutes * 2, personalNotes: '', createdAt: now },
        { id: 'a2', userId: 'u1', problemId: p1.id, moduleId: 'SDE-A01', attemptNumber: 2, status: 'failed', timeTakenMinutes: p1.estimatedMinutes * 2, personalNotes: '', createdAt: now },
        { id: 'a3', userId: 'u1', problemId: p1.id, moduleId: 'SDE-A01', attemptNumber: 3, status: 'failed', timeTakenMinutes: p1.estimatedMinutes * 2, personalNotes: '', createdAt: now },
      ],
      submissions: {},
      assessments: [
        { id: 'q1', userId: 'u1', moduleId: 'SDE-A01', assessmentType: 'concept_quiz', scorePct: 60, passed: false, weakTags: ['internals'], feedbackNotes: '', completedAt: now },
      ],
      revisionSchedules: {},
      nowIso: now,
    });

    const reasons = weak.map((w) => w.triggerReason);
    expect(reasons).toContain('repeated_failures');
    expect(reasons).toContain('slow_solving');
    expect(reasons).toContain('low_assessment');
  });

  it('Revision Engine advances [1,3,7,14,30] to mastered on pass and steps back cleanly on fail', () => {
    let sched = createInitialRevisionSchedule('u1', 'SDE-A01', '2026-12-01T00:00:00Z');
    expect(sched.intervalDays).toBe(1);

    // Pass 4 steps -> 3d, 7d, 14d, 30d
    for (const expectedDays of [3, 7, 14, 30]) {
      const res = recordRevisionOutcome({ schedule: sched, scorePct: 90, nowIso: '2026-12-02T00:00:00Z' });
      expect(res.passed).toBe(true);
      expect(res.schedule.intervalDays).toBe(expectedDays);
      sched = res.schedule;
    }

    // Fail at step 4 (30d) -> drops by 2 to step 2 (7d), creates weakSkill + targetedTask
    const failRes = recordRevisionOutcome({
      schedule: sched,
      scorePct: 65,
      failedSubConcept: 'generators',
      currentWeek: 5,
      nowIso: '2026-12-10T00:00:00Z',
    });
    expect(failRes.passed).toBe(false);
    expect(failRes.schedule.intervalStep).toBe(2);
    expect(failRes.schedule.intervalDays).toBe(7);
    expect(failRes.weakSkill?.triggerReason).toBe('failed_revision');
    expect(failRes.targetedTask?.weekNumber).toBe(5);
    expect(failRes.targetedTask?.isMandatory).toBe(true);

    // Passing at step 4 graduates to mastered
    const masterRes = recordRevisionOutcome({ schedule: sched, scorePct: 95, nowIso: '2026-12-12T00:00:00Z' });
    expect(masterRes.schedule.status).toBe('mastered');
  });

  it('Weekly Scheduler blocks week completion with unfinished mandatory tasks and rolls behind tasks forward', () => {
    const tasks: WeeklyLearningTask[] = [
      { id: 't1', weekNumber: 1, moduleId: 'SDE-A01', taskType: 'watch', title: 'Python Basics', targetEntityId: 'e1', expectedHours: 8, actualHours: 0, isMandatory: true, completed: false },
      { id: 't2', weekNumber: 1, moduleId: 'SDE-A01', taskType: 'lab', title: 'CLI Lab', targetEntityId: 'e2', expectedHours: 6, actualHours: 6, isMandatory: true, completed: true },
      { id: 't3', weekNumber: 2, moduleId: 'SDE-A02', taskType: 'practice', title: 'TS Drills', targetEntityId: 'e3', expectedHours: 10, actualHours: 0, isMandatory: true, completed: false },
    ];

    const checkBefore = checkWeekCompletion(tasks, 1);
    expect(checkBefore.allowed).toBe(false);
    expect(checkBefore.unfinishedMandatory.length).toBe(1);

    const { tasks: rolled, movedCount } = rescheduleBehindTasks(tasks, 2, 20);
    expect(movedCount).toBe(1);
    const movedTask = rolled.find((t) => t.id === 't1')!;
    expect(movedTask.weekNumber).toBe(2);
    expect(movedTask.rolledOverFromWeek).toBe(1);
    expect(rolled.length).toBe(3); // Never deletes incomplete tasks
  });
});

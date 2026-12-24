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

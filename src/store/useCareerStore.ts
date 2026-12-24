import { create } from 'zustand';
import {
  createEmptyCareerState,
  localVaultRepo,
  resolveRepository,
  type BackendMode,
  type DataRepository,
} from '@/services/storageAdapter';
import { evaluateConstruction } from '@/engine/constructionEngine';
import { SKILLS_BY_ID } from '@/data/skills';
import { PROJECTS_BY_ID } from '@/data/projects';
import { CERTIFICATIONS } from '@/data/certifications';
import { INTERVIEW_QUESTIONS, PRACTICAL_LABS } from '@/data/labsAndInterviews';
import { READINESS_COMPETENCIES } from '@/data/readinessAndPlan';
import {
  ALL_MODULES,
  ALL_PROBLEMS,
  ASSIGNMENTS_BY_MODULE,
  DOCS_BY_MODULE,
  MODULES_BY_ID,
  PROBLEMS_BY_MODULE,
  VIDEOS_BY_MODULE,
} from '@/data/seeds/seedLoader';
import { WEEKLY_PLAN } from '@/data/readinessAndPlan';
import {
  deriveSkillPatchFromGate,
  evaluateBuildingBridge,
  type ThreeTierBuildingBridge,
} from '@/engines/buildingBridge';
import {
  createInitialRevisionSchedule,
  recordRevisionOutcome,
} from '@/engines/revisionEngine';
import { detectWeakSkills } from '@/engines/weakSkillDetector';
import { rescheduleBehindTasks } from '@/engines/weeklyScheduler';
import {
  PILLAR_TO_WING,
  createEmptyMasteryState,
  pdfCodeToSkillId,
  type AssessmentResult,
  type LabSubmission,
  type MasteryUserState,
  type ProblemAttempt,
  type ResourceProgress,
  type RevisionSchedule,
  type VerificationGateSubmission,
  type WeakSkillRecord,
  type WeeklyLearningTask,
} from '@/types/learning';
import type {
  CertificationProgress,
  ConstructionEvaluation,
  ConstructionEvent,
  InterviewProgress,
  LabProgress,
  LearningSession,
  ProjectProgress,
  ReadinessAssessment,
  SkillProgress,
  UserCareerState,
  UserProfile,
  UserSettings,
  WeeklyPlanProgress,
  WingId,
} from '@/types/fde';

const SESSION_TOKEN_KEY = 'fde_ascension_session_token_v1';
const SESSION_USER_KEY = 'fde_ascension_session_user_v1';
const GUEST_STATE_KEY = 'fde_ascension_guest_state_v1';

export interface UpgradeNotification {
  id: string;
  kind: 'stage' | 'component' | 'milestone' | 'info';
  title: string;
  subtitle: string;
  wingId?: WingId | 'core';
}

export interface ActiveConstructionWork {
  id: string;
  timestamp: number;
  wingId: WingId | 'core';
  sourceType: 'skill' | 'project' | 'lab' | 'certification' | 'interview' | 'readiness';
  sourceLabel: string;
  actionLabel: string;
  prevBuildingPct: number;
  nextBuildingPct: number;
  prevWingPct: number;
  nextWingPct: number;
  nextTargetName: string;
  nextTargetPct: number;
  stageUnlocked?: number;
  componentUnlocked?: string;
}

function getStageWorkAction(wingStage: number, sourceType: ActiveConstructionWork['sourceType']): string {
  if (sourceType === 'certification') return 'Illuminating credential monolith in Central Atrium';
  if (sourceType === 'readiness') return 'Auditing FDE readiness gate & calibrating Command Spire';
  if (wingStage === 0) return 'Mobilizing tower crane, excavating footings & staking rebar';
  if (wingStage === 1) return 'Pouring reinforced concrete foundation slab & steel dowels';
  if (wingStage === 2) return 'Hoisting structural concrete columns, girders & floor decks';
  if (wingStage === 3) return 'Assembling precast architectural walls & laboratory partitions';
  if (wingStage === 4) return 'Wiring power busways, cooling conduits & server/AI systems';
  if (wingStage === 5) return 'Installing reflective curtain-wall glass & architectural cladding';
  if (wingStage === 6) return 'Furnishing developer bays, neural holo-tables & client suites';
  return 'Operating full Stage 7 FDE Headquarters command systems';
}

function buildConstructionWorkUpdate(params: {
  wingId: WingId | 'core';
  sourceType: ActiveConstructionWork['sourceType'];
  sourceLabel: string;
  prevEval: ConstructionEvaluation;
  nextEval: ConstructionEvaluation;
  newEvents: ConstructionEvent[];
}): ActiveConstructionWork {
  const { wingId, sourceType, sourceLabel, prevEval, nextEval, newEvents } = params;
  const prevWingPct =
    wingId === 'core' ? prevEval.overallBuildingPercent : prevEval.wingMetrics[wingId].weightedProgress;
  const nextWingPct =
    wingId === 'core' ? nextEval.overallBuildingPercent : nextEval.wingMetrics[wingId].weightedProgress;
  const wingStage =
    wingId === 'core' ? nextEval.currentStage : nextEval.wingMetrics[wingId].wingStage;

  const wingLocked = nextEval.nextLockedComponents.find((c) => c.wingId === wingId);
  const nextComp = wingLocked || nextEval.nextLockedComponents[0] || null;

  const stageEv = newEvents.find((e) => e.type === 'stage');
  const compEv = newEvents.find((e) => e.type === 'component');

  return {
    id: `work-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: Date.now(),
    wingId,
    sourceType,
    sourceLabel,
    actionLabel: compEv
      ? `Completed structure: ${compEv.title.replace(/^Constructed:\s*/, '')}`
      : getStageWorkAction(wingStage, sourceType),
    prevBuildingPct: prevEval.overallBuildingPercent,
    nextBuildingPct: nextEval.overallBuildingPercent,
    prevWingPct,
    nextWingPct,
    nextTargetName: nextComp ? nextComp.name : 'Complete FDE Headquarters',
    nextTargetPct: nextComp ? Math.round(nextComp.progress * 100) : 100,
    stageUnlocked: stageEv?.stage,
    componentUnlocked: compEv?.title,
  };
}

interface CareerStore {
  initialized: boolean;
  loading: boolean;
  syncing: boolean;
  error: string | null;
  backendMode: BackendMode;
  repo: DataRepository;
  user: UserProfile | null;
  token: string | null;
  state: UserCareerState;
  evaluation: ConstructionEvaluation;
  buildingBridge: ThreeTierBuildingBridge;
  detectedWeakSkills: WeakSkillRecord[];
  notifications: UpgradeNotification[];
  activeConstructionWork: ActiveConstructionWork | null;
  pendingFocusTarget: (WingId | 'core') | null;
  pendingFinalLook: boolean;

  // Lifecycle & Auth
  init: () => Promise<void>;
  register: (email: string, password: string, displayName: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
  dismissNotification: (id: string) => void;
  clearActiveConstructionWork: () => void;
  requestFocusOnSite: (target: WingId | 'core') => void;
  consumePendingFocusTarget: () => (WingId | 'core') | null;
  requestFinalLook: () => void;
  consumePendingFinalLook: () => boolean;

  // Domain Mutations (immutable updates + persistence + construction diff)
  updateSkill: (skillId: string, patch: Partial<SkillProgress>) => Promise<void>;
  updateProject: (projectId: string, patch: Partial<ProjectProgress>) => Promise<void>;
  updateCertification: (certId: string, patch: Partial<CertificationProgress>) => Promise<void>;
  updateLab: (labId: string, patch: Partial<LabProgress>) => Promise<void>;
  updateInterview: (questionId: string, patch: Partial<InterviewProgress>) => Promise<void>;
  updateWeek: (week: number, patch: Partial<WeeklyPlanProgress>) => Promise<void>;
  updateReadiness: (competencyId: string, patch: Partial<ReadinessAssessment>) => Promise<void>;
  addLearningSession: (session: Omit<LearningSession, 'id'>) => Promise<void>;
  deleteLearningSession: (sessionId: string) => Promise<void>;
  updateSettings: (patch: Partial<UserSettings>) => Promise<void>;

  // Learning, Practice & Engineering Mastery Engine Mutations
  toggleResourceProgress: (
    moduleId: string,
    resourceType: ResourceProgress['resourceType'],
    resourceId: string,
    minutesSpent?: number
  ) => Promise<void>;
  logProblemAttempt: (
    attempt: Omit<ProblemAttempt, 'id' | 'userId' | 'attemptNumber' | 'createdAt'>
  ) => Promise<void>;
  submitLabAssignment: (
    submission: Omit<LabSubmission, 'id' | 'userId' | 'submittedAt'>
  ) => Promise<void>;
  recordAssessment: (
    result: Omit<AssessmentResult, 'id' | 'userId' | 'completedAt'>
  ) => Promise<void>;
  saveModuleNotes: (moduleId: string, notes: string) => Promise<void>;
  completeRevisionReview: (
    moduleId: string,
    scorePct: number,
    failedSubConcept?: string
  ) => Promise<{ passed: boolean; nextIntervalDays: number; status: RevisionSchedule['status'] }>;
  saveVerificationGate: (
    gateId: string,
    patch: Partial<VerificationGateSubmission>
  ) => Promise<void>;
  toggleWeeklyTask: (taskId: string, actualHours?: number) => Promise<void>;
  addWeeklyTask: (task: Omit<WeeklyLearningTask, 'id'>) => Promise<void>;
  rescheduleBehindWeeklyTasks: (currentWeek: number) => Promise<number>;
  ensureDefaultWeeklyTasks: () => Promise<void>;

  // Backup / Restore / Reset
  exportBackupJson: () => string;
  importBackupJson: (jsonText: string) => Promise<void>;
  resetProgress: () => Promise<void>;
}

function loadGuestState(): UserCareerState {
  try {
    const raw = localStorage.getItem(GUEST_STATE_KEY);
    if (!raw) return createEmptyCareerState();
    const parsed = JSON.parse(raw);
    return {
      ...createEmptyCareerState(),
      ...parsed,
      mastery: { ...createEmptyMasteryState(), ...(parsed?.mastery || {}) },
    };
  } catch {
    return createEmptyCareerState();
  }
}

function saveGuestState(state: UserCareerState): void {
  try {
    localStorage.setItem(GUEST_STATE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

function computeMasteryDerived(state: UserCareerState, userId: string = 'local-guest') {
  const mastery = state.mastery || createEmptyMasteryState();
  const buildingBridge = evaluateBuildingBridge({
    modules: ALL_MODULES,
    videosByModule: VIDEOS_BY_MODULE,
    docsByModule: DOCS_BY_MODULE,
    problemsByModule: PROBLEMS_BY_MODULE,
    assignmentsByModule: ASSIGNMENTS_BY_MODULE,
    mastery,
  });
  const liveWeak = detectWeakSkills({
    userId,
    modules: ALL_MODULES,
    problems: ALL_PROBLEMS,
    attempts: mastery.problemAttempts,
    submissions: mastery.labSubmissions,
    assessments: mastery.assessmentResults,
    revisionSchedules: mastery.revisionSchedules,
  });
  const mergedMap = new Map<string, WeakSkillRecord>();
  for (const w of mastery.weakSkills) {
    if (!w.resolvedAt) mergedMap.set(`${w.moduleId}:${w.triggerReason}`, w);
  }
  for (const w of liveWeak) {
    mergedMap.set(`${w.moduleId}:${w.triggerReason}`, w);
  }
  return { buildingBridge, detectedWeakSkills: Array.from(mergedMap.values()) };
}

function buildDefaultWeeklyTasks(): WeeklyLearningTask[] {
  const tasks: WeeklyLearningTask[] = [];
  for (const wk of WEEKLY_PLAN) {
    const moduleCode =
      wk.primaryWing === 'sde'
        ? 'SDE-A01'
        : wk.primaryWing === 'ai'
          ? 'AI-A01'
          : wk.primaryWing === 'customer'
            ? 'CFP-A01'
            : wk.primaryWing === 'mlops'
              ? 'MLO-01'
              : wk.primaryWing === 'architecture'
                ? 'ARCH-01'
                : 'CON-01';
    tasks.push({
      id: `wk-${wk.week}-study`,
      weekNumber: wk.week,
      moduleId: moduleCode,
      taskType: 'watch',
      title: `Study & Docs: ${wk.topics.slice(0, 2).join(' + ')}`,
      targetEntityId: `week-${wk.week}-topics`,
      expectedHours: Math.max(2, Math.round(wk.estimatedHours * 0.45)),
      actualHours: 0,
      isMandatory: true,
      completed: false,
    });
    if (wk.practicalLabs.length > 0) {
      tasks.push({
        id: `wk-${wk.week}-lab`,
        weekNumber: wk.week,
        moduleId: moduleCode,
        taskType: 'lab',
        title: `Lab Execution: ${wk.practicalLabs[0]}`,
        targetEntityId: `week-${wk.week}-lab`,
        expectedHours: Math.max(2, Math.round(wk.estimatedHours * 0.35)),
        actualHours: 0,
        isMandatory: true,
        completed: false,
      });
    }
    tasks.push({
      id: `wk-${wk.week}-gate`,
      weekNumber: wk.week,
      moduleId: moduleCode,
      taskType: 'assessment',
      title: `Deliverable Gate: ${wk.deliverableGate}`,
      targetEntityId: `week-${wk.week}-gate`,
      expectedHours: Math.max(1, Math.round(wk.estimatedHours * 0.2)),
      actualHours: 0,
      isMandatory: true,
      completed: false,
    });
  }
  return tasks;
}

const initialEmptyState = createEmptyCareerState();
const initialDerived = computeMasteryDerived(initialEmptyState, 'local-guest');

export const useCareerStore = create<CareerStore>((set, get) => {
  function applyStateAndDetectUpgrades(
    nextState: UserCareerState,
    persistEvents: boolean
  ): { evaluation: ConstructionEvaluation; newEvents: ConstructionEvent[]; toasts: UpgradeNotification[] } {
    const prevEval = get().evaluation;
    const nextEval = evaluateConstruction(nextState);
    const newEvents: ConstructionEvent[] = [];
    const toasts: UpgradeNotification[] = [];
    const now = new Date().toISOString();

    if (persistEvents) {
      // Detect new Stage unlock
      if (nextEval.currentStage > prevEval.currentStage) {
        const ev: ConstructionEvent = {
          id: `stage-${nextEval.currentStage}-${Date.now()}`,
          timestamp: now,
          type: 'stage',
          title: `Construction Advanced: ${nextEval.stageInfo.name}`,
          description: nextEval.stageInfo.description,
          stage: nextEval.currentStage,
          wingId: 'core',
        };
        newEvents.push(ev);
        toasts.push({
          id: ev.id,
          kind: 'stage',
          title: `STAGE ${nextEval.currentStage} UNLOCKED — ${nextEval.stageInfo.name}`,
          subtitle: nextEval.stageInfo.tagline,
          wingId: 'core',
        });
      }

      // Detect newly unlocked building components
      for (const comp of nextEval.componentList) {
        if (comp.stage === 0) continue;
        const wasUnlocked = prevEval.components[comp.id]?.unlocked;
        if (comp.unlocked && !wasUnlocked) {
          const ev: ConstructionEvent = {
            id: `comp-${comp.id}-${Date.now()}`,
            timestamp: now,
            type: 'component',
            title: `Constructed: ${comp.name}`,
            description: comp.description,
            stage: comp.stage,
            wingId: comp.wingId,
          };
          newEvents.push(ev);
          toasts.push({
            id: ev.id,
            kind: 'component',
            title: `Architectural Upgrade: ${comp.name}`,
            subtitle: `${comp.roomName} is now constructed.`,
            wingId: comp.wingId,
          });
        }
      }

      // Detect newly unlocked career milestones
      for (const ms of nextEval.milestones) {
        const prevMs = prevEval.milestones.find((m) => m.id === ms.id);
        if (ms.unlocked && !prevMs?.unlocked) {
          const ev: ConstructionEvent = {
            id: `ms-${ms.id}-${Date.now()}`,
            timestamp: now,
            type: 'milestone',
            title: `Milestone Achieved: ${ms.title}`,
            description: ms.description,
            wingId: ms.wingId,
          };
          newEvents.push(ev);
          toasts.push({
            id: ev.id,
            kind: 'milestone',
            title: `Career Milestone: ${ms.title}`,
            subtitle: ms.description,
            wingId: ms.wingId,
          });
        }
      }
    }

    return { evaluation: nextEval, newEvents, toasts };
  }

  async function persistNewEvents(events: ConstructionEvent[]) {
    const { user, token, repo } = get();
    if (user && token) {
      for (const ev of events) {
        await repo.addConstructionEvent(token, user.id, ev).catch(() => undefined);
      }
    }
  }

  async function commitMasteryUpdate(params: {
    nextMastery: MasteryUserState;
    moduleId?: string;
    sourceLabel?: string;
    sourceType?: ActiveConstructionWork['sourceType'];
    wingOverride?: WingId | 'core';
  }) {
    const { state, user, token, repo } = get();
    const userId = user?.id || 'local-guest';
    let workingMastery: MasteryUserState = { ...params.nextMastery };

    let tempState: UserCareerState = { ...state, mastery: workingMastery };
    let derived = computeMasteryDerived(tempState, userId);

    let syncedSkill: SkillProgress | null = null;
    let nextSkills = state.skills;
    let workWing: WingId | 'core' = params.wingOverride || 'sde';

    if (params.moduleId) {
      const mod = MODULES_BY_ID[params.moduleId];
      if (mod) {
        workWing = PILLAR_TO_WING[mod.pillar];
      }
      const gate = derived.buildingBridge.moduleGates[params.moduleId];
      if (gate) {
        if (gate.status === 'completed' && !workingMastery.revisionSchedules[params.moduleId]) {
          workingMastery = {
            ...workingMastery,
            revisionSchedules: {
              ...workingMastery.revisionSchedules,
              [params.moduleId]: createInitialRevisionSchedule(userId, params.moduleId),
            },
          };
          tempState = { ...state, mastery: workingMastery };
          derived = computeMasteryDerived(tempState, userId);
        }

        const skillId = pdfCodeToSkillId(params.moduleId);
        const existingSkill = state.skills[skillId];
        const modSubs = Object.values(workingMastery.labSubmissions).filter(
          (s) => s.moduleId === params.moduleId
        );
        const latestSub = modSubs.sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))[0];
        const modAss = workingMastery.assessmentResults.filter(
          (a) => a.moduleId === params.moduleId
        );
        const latestAss = modAss.sort((a, b) => b.completedAt.localeCompare(a.completedAt))[0];
        const patch = deriveSkillPatchFromGate(
          skillId,
          gate,
          existingSkill,
          latestSub,
          latestAss,
          workingMastery.moduleNotes[params.moduleId]
        );
        if (patch) {
          const now = new Date().toISOString();
          syncedSkill = {
            skillId,
            status: patch.status || existingSkill?.status || 'Learning',
            proficiency: patch.proficiency ?? existingSkill?.proficiency ?? 1,
            githubUrl: patch.githubUrl ?? existingSkill?.githubUrl,
            evidenceLinks: patch.evidenceLinks ?? existingSkill?.evidenceLinks ?? [],
            notes: patch.notes ?? existingSkill?.notes ?? '',
            completionDate:
              patch.status === 'Production Ready' || patch.status === 'Mastered'
                ? existingSkill?.completionDate || now.slice(0, 10)
                : existingSkill?.completionDate,
            updatedAt: now,
          };
          nextSkills = { ...state.skills, [skillId]: syncedSkill };
        }
      }
    }

    const nextState: UserCareerState = {
      ...state,
      skills: nextSkills,
      mastery: workingMastery,
    };
    const prevEval = get().evaluation;
    const { evaluation, newEvents, toasts } = applyStateAndDetectUpgrades(nextState, true);
    const finalState: UserCareerState =
      newEvents.length > 0
        ? { ...nextState, constructionEvents: [...newEvents, ...nextState.constructionEvents] }
        : nextState;

    const activeConstructionWork = params.sourceLabel
      ? buildConstructionWorkUpdate({
          wingId: workWing,
          sourceType: params.sourceType || 'skill',
          sourceLabel: params.sourceLabel,
          prevEval,
          nextEval: evaluation,
          newEvents,
        })
      : get().activeConstructionWork;

    set((s) => ({
      state: finalState,
      evaluation,
      buildingBridge: derived.buildingBridge,
      detectedWeakSkills: derived.detectedWeakSkills,
      activeConstructionWork,
      notifications: [...toasts, ...s.notifications].slice(0, 4),
    }));

    if (user && token) {
      await repo.saveMastery(token, user.id, workingMastery).catch((e) => set({ error: String(e) }));
      if (syncedSkill) {
        await repo.saveSkill(token, user.id, syncedSkill).catch((e) => set({ error: String(e) }));
      }
      await persistNewEvents(newEvents);
    } else {
      saveGuestState(finalState);
    }
  }

  return {
    initialized: false,
    loading: true,
    syncing: false,
    error: null,
    backendMode: 'local-vault',
    repo: localVaultRepo,
    user: null,
    token: null,
    state: initialEmptyState,
    evaluation: evaluateConstruction(initialEmptyState),
    buildingBridge: initialDerived.buildingBridge,
    detectedWeakSkills: initialDerived.detectedWeakSkills,
    notifications: [],
    activeConstructionWork: null,
    pendingFocusTarget: null,
    pendingFinalLook: false,

    init: async () => {
      set({ loading: true, error: null });
      try {
        const repo = await resolveRepository();
        const savedToken = localStorage.getItem(SESSION_TOKEN_KEY);

        if (savedToken) {
          // Verify saved session against active repo (or local vault if token is vault:)
          const activeRepo = savedToken.startsWith('vault:') ? localVaultRepo : repo;
          const user = await activeRepo.getCurrentUser(savedToken);
          if (user) {
            const loaded = await activeRepo.loadState(savedToken, user.id);
            const derived = computeMasteryDerived(loaded, user.id);
            set({
              repo: activeRepo,
              backendMode: activeRepo.mode,
              user,
              token: savedToken,
              state: loaded,
              evaluation: evaluateConstruction(loaded),
              buildingBridge: derived.buildingBridge,
              detectedWeakSkills: derived.detectedWeakSkills,
              initialized: true,
              loading: false,
            });
            return;
          }
          localStorage.removeItem(SESSION_TOKEN_KEY);
          localStorage.removeItem(SESSION_USER_KEY);
        }

        // Default seamless local workspace (strictly empty Stage 0 on first launch — zero artificial progress)
        const guest = loadGuestState();
        const guestDerived = computeMasteryDerived(guest, 'local-guest');
        set({
          repo,
          backendMode: repo.mode,
          user: null,
          token: null,
          state: guest,
          evaluation: evaluateConstruction(guest),
          buildingBridge: guestDerived.buildingBridge,
          detectedWeakSkills: guestDerived.detectedWeakSkills,
          initialized: true,
          loading: false,
        });
      } catch (err) {
        const guest = loadGuestState();
        const guestDerived = computeMasteryDerived(guest, 'local-guest');
        set({
          repo: localVaultRepo,
          backendMode: 'local-vault',
          state: guest,
          evaluation: evaluateConstruction(guest),
          buildingBridge: guestDerived.buildingBridge,
          detectedWeakSkills: guestDerived.detectedWeakSkills,
          error: err instanceof Error ? err.message : 'Initialization fallback engaged.',
          initialized: true,
          loading: false,
        });
      }
    },

    register: async (email, password, displayName) => {
      set({ syncing: true, error: null });
      try {
        const repo = await resolveRepository();
        const result = await repo.register(email, password, displayName);
        localStorage.setItem(SESSION_TOKEN_KEY, result.token);
        localStorage.setItem(SESSION_USER_KEY, JSON.stringify(result.user));

        // If the user already logged progress in guest workspace before registering, offer seamless carryover only if guest has data
        const currentGuest = get().user ? null : get().state;
        const guestHasData =
          currentGuest &&
          (Object.keys(currentGuest.skills).length > 0 ||
            Object.keys(currentGuest.projects).length > 0 ||
            Object.keys(currentGuest.labs).length > 0);

        let userState: UserCareerState;
        if (guestHasData && currentGuest) {
          userState = await repo.importState(result.token, result.user.id, currentGuest);
        } else {
          userState = await repo.loadState(result.token, result.user.id);
        }

        const derived = computeMasteryDerived(userState, result.user.id);
        set({
          repo,
          backendMode: result.mode,
          user: result.user,
          token: result.token,
          state: userState,
          evaluation: evaluateConstruction(userState),
          buildingBridge: derived.buildingBridge,
          detectedWeakSkills: derived.detectedWeakSkills,
          syncing: false,
        });
      } catch (err) {
        set({
          syncing: false,
          error: err instanceof Error ? err.message : 'Registration failed.',
        });
        throw err;
      }
    },

    login: async (email, password) => {
      set({ syncing: true, error: null });
      try {
        const repo = await resolveRepository();
        const result = await repo.login(email, password);
        localStorage.setItem(SESSION_TOKEN_KEY, result.token);
        localStorage.setItem(SESSION_USER_KEY, JSON.stringify(result.user));
        const userState = await repo.loadState(result.token, result.user.id);
        const derived = computeMasteryDerived(userState, result.user.id);
        set({
          repo,
          backendMode: result.mode,
          user: result.user,
          token: result.token,
          state: userState,
          evaluation: evaluateConstruction(userState),
          buildingBridge: derived.buildingBridge,
          detectedWeakSkills: derived.detectedWeakSkills,
          syncing: false,
        });
      } catch (err) {
        set({
          syncing: false,
          error: err instanceof Error ? err.message : 'Sign-in failed.',
        });
        throw err;
      }
    },

    logout: async () => {
      const { token, repo } = get();
      if (token) {
        await repo.logout(token).catch(() => undefined);
      }
      localStorage.removeItem(SESSION_TOKEN_KEY);
      localStorage.removeItem(SESSION_USER_KEY);
      const guest = loadGuestState();
      const derived = computeMasteryDerived(guest, 'local-guest');
      set({
        user: null,
        token: null,
        state: guest,
        evaluation: evaluateConstruction(guest),
        buildingBridge: derived.buildingBridge,
        detectedWeakSkills: derived.detectedWeakSkills,
        activeConstructionWork: null,
        pendingFocusTarget: null,
        error: null,
      });
    },

    clearError: () => set({ error: null }),

    dismissNotification: (id) =>
      set((s) => ({ notifications: s.notifications.filter((n) => n.id !== id) })),

    clearActiveConstructionWork: () => set({ activeConstructionWork: null }),

    requestFocusOnSite: (target) => set({ pendingFocusTarget: target }),

    consumePendingFocusTarget: () => {
      const target = get().pendingFocusTarget;
      if (target) set({ pendingFocusTarget: null });
      return target;
    },

    requestFinalLook: () => set({ pendingFinalLook: true }),

    consumePendingFinalLook: () => {
      const flag = get().pendingFinalLook;
      if (flag) set({ pendingFinalLook: false });
      return flag;
    },

    updateSkill: async (skillId, patch) => {
      const { state, user, token, repo } = get();
      const now = new Date().toISOString();
      const existing: SkillProgress = state.skills[skillId] || {
        skillId,
        status: 'Not Started',
        proficiency: 0,
        evidenceLinks: [],
        notes: '',
        updatedAt: now,
      };
      const updated: SkillProgress = {
        ...existing,
        ...patch,
        skillId,
        updatedAt: now,
      };
      if (
        (updated.status === 'Production Ready' || updated.status === 'Mastered') &&
        !updated.completionDate
      ) {
        updated.completionDate = now.slice(0, 10);
      }

      const nextState: UserCareerState = {
        ...state,
        skills: { ...state.skills, [skillId]: updated },
      };
      const prevEval = get().evaluation;
      const { evaluation, newEvents, toasts } = applyStateAndDetectUpgrades(nextState, true);
      const finalState: UserCareerState =
        newEvents.length > 0
          ? { ...nextState, constructionEvents: [...newEvents, ...nextState.constructionEvents] }
          : nextState;

      const skillDef = SKILLS_BY_ID[skillId];
      const activeConstructionWork =
        updated.status !== 'Not Started'
          ? buildConstructionWorkUpdate({
              wingId: skillDef?.wingId || 'sde',
              sourceType: 'skill',
              sourceLabel: skillDef?.name || skillId,
              prevEval,
              nextEval: evaluation,
              newEvents,
            })
          : get().activeConstructionWork;

      set((s) => ({
        state: finalState,
        evaluation,
        activeConstructionWork,
        notifications: [...toasts, ...s.notifications].slice(0, 4),
      }));

      if (user && token) {
        await repo.saveSkill(token, user.id, updated).catch((e) => set({ error: String(e) }));
        await persistNewEvents(newEvents);
      } else {
        saveGuestState(finalState);
      }
    },

    updateProject: async (projectId, patch) => {
      const { state, user, token, repo } = get();
      const now = new Date().toISOString();
      const existing: ProjectProgress = state.projects[projectId] || {
        projectId,
        status: 'Not Started',
        completedStages: [],
        productionChecklist: {},
        githubUrl: '',
        liveUrl: '',
        notes: '',
        updatedAt: now,
      };
      const updated: ProjectProgress = {
        ...existing,
        ...patch,
        projectId,
        updatedAt: now,
      };
      if ((updated.status === 'Production Ready' || updated.status === 'Completed') && !updated.completedDate) {
        updated.completedDate = now.slice(0, 10);
      }

      const nextState: UserCareerState = {
        ...state,
        projects: { ...state.projects, [projectId]: updated },
      };
      const prevEval = get().evaluation;
      const { evaluation, newEvents, toasts } = applyStateAndDetectUpgrades(nextState, true);
      const finalState: UserCareerState =
        newEvents.length > 0
          ? { ...nextState, constructionEvents: [...newEvents, ...nextState.constructionEvents] }
          : nextState;

      const projDef = PROJECTS_BY_ID[projectId];
      const activeConstructionWork =
        updated.status !== 'Not Started' || updated.completedStages.length > 0
          ? buildConstructionWorkUpdate({
              wingId: projDef?.wingId || 'sde',
              sourceType: 'project',
              sourceLabel: projDef?.name || projectId,
              prevEval,
              nextEval: evaluation,
              newEvents,
            })
          : get().activeConstructionWork;

      set((s) => ({
        state: finalState,
        evaluation,
        activeConstructionWork,
        notifications: [...toasts, ...s.notifications].slice(0, 4),
      }));

      if (user && token) {
        await repo.saveProject(token, user.id, updated).catch((e) => set({ error: String(e) }));
        await persistNewEvents(newEvents);
      } else {
        saveGuestState(finalState);
      }
    },

    updateCertification: async (certId, patch) => {
      const { state, user, token, repo } = get();
      const now = new Date().toISOString();
      const existing: CertificationProgress = state.certifications[certId] || {
        certId,
        status: 'Interested',
        confirmedPassed: false,
        notes: '',
        updatedAt: now,
      };
      const updated: CertificationProgress = {
        ...existing,
        ...patch,
        certId,
        updatedAt: now,
      };
      if (updated.status !== 'Passed') {
        updated.confirmedPassed = false;
      }

      const nextState: UserCareerState = {
        ...state,
        certifications: { ...state.certifications, [certId]: updated },
      };
      const prevEval = get().evaluation;
      const { evaluation, newEvents, toasts } = applyStateAndDetectUpgrades(nextState, true);
      const finalState: UserCareerState =
        newEvents.length > 0
          ? { ...nextState, constructionEvents: [...newEvents, ...nextState.constructionEvents] }
          : nextState;

      const certDef = CERTIFICATIONS.find((c) => c.id === certId);
      const activeConstructionWork =
        updated.status === 'Passed' && updated.confirmedPassed
          ? buildConstructionWorkUpdate({
              wingId: 'core',
              sourceType: 'certification',
              sourceLabel: certDef?.name || certId,
              prevEval,
              nextEval: evaluation,
              newEvents,
            })
          : get().activeConstructionWork;

      set((s) => ({
        state: finalState,
        evaluation,
        activeConstructionWork,
        notifications: [...toasts, ...s.notifications].slice(0, 4),
      }));

      if (user && token) {
        await repo.saveCertification(token, user.id, updated).catch((e) => set({ error: String(e) }));
        await persistNewEvents(newEvents);
      } else {
        saveGuestState(finalState);
      }
    },

    updateLab: async (labId, patch) => {
      const { state, user, token, repo } = get();
      const now = new Date().toISOString();
      const existing: LabProgress = state.labs[labId] || {
        labId,
        completed: false,
        checkedItems: [],
        evidenceUrl: '',
        timeSpentMinutes: 0,
        notes: '',
        updatedAt: now,
      };
      const updated: LabProgress = {
        ...existing,
        ...patch,
        labId,
        updatedAt: now,
      };
      if (updated.completed && !updated.completedAt) {
        updated.completedAt = now;
      }

      const nextState: UserCareerState = {
        ...state,
        labs: { ...state.labs, [labId]: updated },
      };
      const prevEval = get().evaluation;
      const { evaluation, newEvents, toasts } = applyStateAndDetectUpgrades(nextState, true);
      const finalState: UserCareerState =
        newEvents.length > 0
          ? { ...nextState, constructionEvents: [...newEvents, ...nextState.constructionEvents] }
          : nextState;

      const labDef = PRACTICAL_LABS.find((l) => l.id === labId);
      const activeConstructionWork =
        updated.completed || updated.checkedItems.length > 0
          ? buildConstructionWorkUpdate({
              wingId: labDef?.wingId || 'sde',
              sourceType: 'lab',
              sourceLabel: labDef?.title || labId,
              prevEval,
              nextEval: evaluation,
              newEvents,
            })
          : get().activeConstructionWork;

      set((s) => ({
        state: finalState,
        evaluation,
        activeConstructionWork,
        notifications: [...toasts, ...s.notifications].slice(0, 4),
      }));

      if (user && token) {
        await repo.saveLab(token, user.id, updated).catch((e) => set({ error: String(e) }));
        await persistNewEvents(newEvents);
      } else {
        saveGuestState(finalState);
      }
    },

    updateInterview: async (questionId, patch) => {
      const { state, user, token, repo } = get();
      const now = new Date().toISOString();
      const existing: InterviewProgress = state.interviews[questionId] || {
        questionId,
        status: 'Not Practiced',
        practiceCount: 0,
        notes: '',
        updatedAt: now,
      };
      const updated: InterviewProgress = {
        ...existing,
        ...patch,
        questionId,
        updatedAt: now,
      };

      const nextState: UserCareerState = {
        ...state,
        interviews: { ...state.interviews, [questionId]: updated },
      };
      const prevEval = get().evaluation;
      const { evaluation, newEvents, toasts } = applyStateAndDetectUpgrades(nextState, true);
      const finalState: UserCareerState =
        newEvents.length > 0
          ? { ...nextState, constructionEvents: [...newEvents, ...nextState.constructionEvents] }
          : nextState;

      const qDef = INTERVIEW_QUESTIONS.find((q) => q.id === questionId);
      const activeConstructionWork =
        updated.status !== 'Not Practiced'
          ? buildConstructionWorkUpdate({
              wingId: qDef?.wingId || 'core',
              sourceType: 'interview',
              sourceLabel: qDef ? `${qDef.category} Interview Prep` : questionId,
              prevEval,
              nextEval: evaluation,
              newEvents,
            })
          : get().activeConstructionWork;

      set((s) => ({
        state: finalState,
        evaluation,
        activeConstructionWork,
        notifications: [...toasts, ...s.notifications].slice(0, 4),
      }));

      if (user && token) {
        await repo.saveInterview(token, user.id, updated).catch((e) => set({ error: String(e) }));
        await persistNewEvents(newEvents);
      } else {
        saveGuestState(finalState);
      }
    },

    updateWeek: async (week, patch) => {
      const { state, user, token, repo } = get();
      const now = new Date().toISOString();
      const existing: WeeklyPlanProgress = state.weeklyPlan[week] || {
        week,
        completed: false,
        actualHours: 0,
        notes: '',
        updatedAt: now,
      };
      const updated: WeeklyPlanProgress = {
        ...existing,
        ...patch,
        week,
        updatedAt: now,
      };
      if (updated.completed && !updated.completedAt) {
        updated.completedAt = now;
      }

      const nextState: UserCareerState = {
        ...state,
        weeklyPlan: { ...state.weeklyPlan, [week]: updated },
      };
      const evaluation = evaluateConstruction(nextState);
      set({ state: nextState, evaluation });

      if (user && token) {
        await repo.saveWeek(token, user.id, updated).catch((e) => set({ error: String(e) }));
      } else {
        saveGuestState(nextState);
      }
    },

    updateReadiness: async (competencyId, patch) => {
      const { state, user, token, repo } = get();
      const now = new Date().toISOString();
      const existing: ReadinessAssessment = state.readiness[competencyId] || {
        competencyId,
        score: 0,
        evidenceSummary: '',
        evidenceLinks: [],
        verifiedBySelfAudit: false,
        updatedAt: now,
      };
      const updated: ReadinessAssessment = {
        ...existing,
        ...patch,
        competencyId,
        updatedAt: now,
      };

      const nextState: UserCareerState = {
        ...state,
        readiness: { ...state.readiness, [competencyId]: updated },
      };
      const prevEval = get().evaluation;
      const { evaluation, newEvents, toasts } = applyStateAndDetectUpgrades(nextState, true);
      const finalState: UserCareerState =
        newEvents.length > 0
          ? { ...nextState, constructionEvents: [...newEvents, ...nextState.constructionEvents] }
          : nextState;

      const rcDef = READINESS_COMPETENCIES.find((r) => r.id === competencyId);
      const activeConstructionWork =
        updated.score > 0
          ? buildConstructionWorkUpdate({
              wingId: 'core',
              sourceType: 'readiness',
              sourceLabel: rcDef?.name || competencyId,
              prevEval,
              nextEval: evaluation,
              newEvents,
            })
          : get().activeConstructionWork;

      set((s) => ({
        state: finalState,
        evaluation,
        activeConstructionWork,
        notifications: [...toasts, ...s.notifications].slice(0, 4),
      }));

      if (user && token) {
        await repo.saveReadiness(token, user.id, updated).catch((e) => set({ error: String(e) }));
        await persistNewEvents(newEvents);
      } else {
        saveGuestState(finalState);
      }
    },

    addLearningSession: async (sessionInput) => {
      const { state, user, token, repo } = get();
      const session: LearningSession = {
        ...sessionInput,
        id: `sess-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      };
      const nextState: UserCareerState = {
        ...state,
        sessions: [session, ...state.sessions],
      };
      set({ state: nextState, evaluation: evaluateConstruction(nextState) });

      if (user && token) {
        await repo.addSession(token, user.id, session).catch((e) => set({ error: String(e) }));
      } else {
        saveGuestState(nextState);
      }
    },

    deleteLearningSession: async (sessionId) => {
      const { state, user, token, repo } = get();
      const nextState: UserCareerState = {
        ...state,
        sessions: state.sessions.filter((s) => s.id !== sessionId),
      };
      set({ state: nextState, evaluation: evaluateConstruction(nextState) });

      if (user && token) {
        await repo.deleteSession(token, user.id, sessionId).catch((e) => set({ error: String(e) }));
      } else {
        saveGuestState(nextState);
      }
    },

    updateSettings: async (patch) => {
      const { state, user, token, repo } = get();
      const settings: UserSettings = { ...state.settings, ...patch };
      const nextState: UserCareerState = { ...state, settings };
      set({ state: nextState });

      if (user && token) {
        await repo.saveSettings(token, user.id, settings).catch((e) => set({ error: String(e) }));
      } else {
        saveGuestState(nextState);
      }
    },

    // ---------- Learning, Practice & Engineering Mastery Engine Actions ----------

    toggleResourceProgress: async (moduleId, resourceType, resourceId, minutesSpent = 0) => {
      const { state, user } = get();
      const mastery = state.mastery || createEmptyMasteryState();
      const key = `${moduleId}:${resourceType}:${resourceId}`;
      const existing = mastery.resourceProgress[key];
      const nextCompleted = !existing?.completed;
      const now = new Date().toISOString();
      const nextRec: ResourceProgress = {
        id: key,
        userId: user?.id || 'local-guest',
        moduleId,
        resourceType,
        resourceId,
        completed: nextCompleted,
        minutesSpent: Math.max(existing?.minutesSpent || 0, minutesSpent),
        completedAt: nextCompleted ? now : null,
      };
      const mod = MODULES_BY_ID[moduleId];
      await commitMasteryUpdate({
        nextMastery: {
          ...mastery,
          resourceProgress: { ...mastery.resourceProgress, [key]: nextRec },
        },
        moduleId,
        sourceLabel: nextCompleted ? `${mod?.skillName || moduleId} (${resourceType})` : undefined,
        sourceType: 'skill',
      });
    },

    logProblemAttempt: async (input) => {
      const { state, user } = get();
      const mastery = state.mastery || createEmptyMasteryState();
      const prevCount = mastery.problemAttempts.filter((a) => a.problemId === input.problemId).length;
      const attempt: ProblemAttempt = {
        ...input,
        id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        userId: user?.id || 'local-guest',
        attemptNumber: prevCount + 1,
        createdAt: new Date().toISOString(),
      };
      const mod = MODULES_BY_ID[input.moduleId];
      await commitMasteryUpdate({
        nextMastery: {
          ...mastery,
          problemAttempts: [attempt, ...mastery.problemAttempts],
        },
        moduleId: input.moduleId,
        sourceLabel: `${mod?.skillName || input.moduleId} — Coding Practice (${input.status})`,
        sourceType: 'lab',
      });
    },

    submitLabAssignment: async (input) => {
      const { state, user } = get();
      const mastery = state.mastery || createEmptyMasteryState();
      const submission: LabSubmission = {
        ...input,
        id: `sub-${input.assignmentId}`,
        userId: user?.id || 'local-guest',
        submittedAt: new Date().toISOString(),
      };
      const mod = MODULES_BY_ID[input.moduleId];
      await commitMasteryUpdate({
        nextMastery: {
          ...mastery,
          labSubmissions: { ...mastery.labSubmissions, [input.assignmentId]: submission },
        },
        moduleId: input.moduleId,
        sourceLabel: `${mod?.skillName || input.moduleId} — Lab Assignment (${input.status})`,
        sourceType: 'project',
      });
    },

    recordAssessment: async (input) => {
      const { state, user } = get();
      const mastery = state.mastery || createEmptyMasteryState();
      const result: AssessmentResult = {
        ...input,
        id: `ass-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        userId: user?.id || 'local-guest',
        completedAt: new Date().toISOString(),
      };
      const mod = MODULES_BY_ID[input.moduleId];
      await commitMasteryUpdate({
        nextMastery: {
          ...mastery,
          assessmentResults: [result, ...mastery.assessmentResults],
        },
        moduleId: input.moduleId,
        sourceLabel: `${mod?.skillName || input.moduleId} — Assessment (${input.scorePct}%)`,
        sourceType: 'readiness',
      });
    },

    saveModuleNotes: async (moduleId, notes) => {
      const { state } = get();
      const mastery = state.mastery || createEmptyMasteryState();
      const mod = MODULES_BY_ID[moduleId];
      await commitMasteryUpdate({
        nextMastery: {
          ...mastery,
          moduleNotes: { ...mastery.moduleNotes, [moduleId]: notes },
        },
        moduleId,
        sourceLabel:
          notes.trim().length >= 20 ? `${mod?.skillName || moduleId} — Revision Notes` : undefined,
        sourceType: 'skill',
      });
    },

    completeRevisionReview: async (moduleId, scorePct, failedSubConcept) => {
      const { state, user } = get();
      const mastery = state.mastery || createEmptyMasteryState();
      const userId = user?.id || 'local-guest';
      const existing =
        mastery.revisionSchedules[moduleId] || createInitialRevisionSchedule(userId, moduleId);
      const outcome = recordRevisionOutcome({
        schedule: existing,
        scorePct,
        failedSubConcept,
        currentWeek: Math.max(
          1,
          Object.values(state.weeklyPlan).filter((w) => w.completed).length + 1
        ),
      });
      const nextWeak = outcome.weakSkill
        ? [outcome.weakSkill, ...mastery.weakSkills]
        : mastery.weakSkills.map((w) =>
            w.moduleId === moduleId && w.triggerReason === 'failed_revision'
              ? { ...w, resolvedAt: new Date().toISOString() }
              : w
          );
      const nextTasks = outcome.targetedTask
        ? [outcome.targetedTask, ...mastery.weeklyTasks]
        : mastery.weeklyTasks;

      const mod = MODULES_BY_ID[moduleId];
      await commitMasteryUpdate({
        nextMastery: {
          ...mastery,
          revisionSchedules: { ...mastery.revisionSchedules, [moduleId]: outcome.schedule },
          weakSkills: nextWeak,
          weeklyTasks: nextTasks,
        },
        moduleId,
        sourceLabel: `${mod?.skillName || moduleId} — Spaced Review (${scorePct}%)`,
        sourceType: 'skill',
      });

      return {
        passed: outcome.passed,
        nextIntervalDays: outcome.schedule.intervalDays,
        status: outcome.schedule.status,
      };
    },

    saveVerificationGate: async (gateId, patch) => {
      const { state } = get();
      const mastery = state.mastery || createEmptyMasteryState();
      const existing: VerificationGateSubmission = mastery.verificationGates[gateId] || {
        gateId,
        submissionText: '',
        repoOrLink: '',
        selfChecklist: {},
        scorePct: null,
        status: 'not_started',
        updatedAt: new Date().toISOString(),
      };
      const updated: VerificationGateSubmission = {
        ...existing,
        ...patch,
        gateId,
        updatedAt: new Date().toISOString(),
      };
      await commitMasteryUpdate({
        nextMastery: {
          ...mastery,
          verificationGates: { ...mastery.verificationGates, [gateId]: updated },
        },
        sourceLabel:
          updated.status === 'passed' ? `Passed Verification ${gateId.toUpperCase()}` : undefined,
        sourceType: 'readiness',
        wingOverride: 'core',
      });
    },

    toggleWeeklyTask: async (taskId, actualHours) => {
      const { state } = get();
      const mastery = state.mastery || createEmptyMasteryState();
      const nextTasks = mastery.weeklyTasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              completed: !t.completed,
              actualHours:
                actualHours !== undefined
                  ? actualHours
                  : !t.completed
                    ? Math.max(t.actualHours, t.expectedHours)
                    : t.actualHours,
            }
          : t
      );
      await commitMasteryUpdate({
        nextMastery: { ...mastery, weeklyTasks: nextTasks },
      });
    },

    addWeeklyTask: async (taskInput) => {
      const { state } = get();
      const mastery = state.mastery || createEmptyMasteryState();
      const task: WeeklyLearningTask = {
        ...taskInput,
        id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      };
      await commitMasteryUpdate({
        nextMastery: { ...mastery, weeklyTasks: [...mastery.weeklyTasks, task] },
      });
    },

    rescheduleBehindWeeklyTasks: async (currentWeek) => {
      const { state } = get();
      const mastery = state.mastery || createEmptyMasteryState();
      const baseTasks =
        mastery.weeklyTasks.length > 0 ? mastery.weeklyTasks : buildDefaultWeeklyTasks();
      const { tasks: rescheduled, movedCount } = rescheduleBehindTasks(
        baseTasks,
        currentWeek,
        state.settings.weeklyStudyHours || 20
      );
      await commitMasteryUpdate({
        nextMastery: { ...mastery, weeklyTasks: rescheduled },
      });
      return movedCount;
    },

    ensureDefaultWeeklyTasks: async () => {
      const { state } = get();
      const mastery = state.mastery || createEmptyMasteryState();
      if (mastery.weeklyTasks.length > 0) return;
      await commitMasteryUpdate({
        nextMastery: { ...mastery, weeklyTasks: buildDefaultWeeklyTasks() },
      });
    },

    exportBackupJson: () => {
      const { state, user } = get();
      return JSON.stringify(
        {
          schema: 'fde-ascension-backup-v1',
          exportedAt: new Date().toISOString(),
          account: user ? { email: user.email, displayName: user.displayName } : { mode: 'local-guest' },
          state,
        },
        null,
        2
      );
    },

    importBackupJson: async (jsonText) => {
      const parsed = JSON.parse(jsonText);
      const rawState = parsed.state || parsed;
      const incoming: UserCareerState = {
        ...createEmptyCareerState(),
        ...rawState,
        mastery: { ...createEmptyMasteryState(), ...(rawState?.mastery || {}) },
      };
      const { user, token, repo } = get();
      if (user && token) {
        const saved = await repo.importState(token, user.id, incoming);
        const derived = computeMasteryDerived(saved, user.id);
        set({
          state: saved,
          evaluation: evaluateConstruction(saved),
          buildingBridge: derived.buildingBridge,
          detectedWeakSkills: derived.detectedWeakSkills,
        });
      } else {
        saveGuestState(incoming);
        const derived = computeMasteryDerived(incoming, 'local-guest');
        set({
          state: incoming,
          evaluation: evaluateConstruction(incoming),
          buildingBridge: derived.buildingBridge,
          detectedWeakSkills: derived.detectedWeakSkills,
        });
      }
    },

    resetProgress: async () => {
      const { user, token, repo } = get();
      const fresh = createEmptyCareerState();
      if (user && token) {
        const saved = await repo.resetState(token, user.id);
        const derived = computeMasteryDerived(saved, user.id);
        set({
          state: saved,
          evaluation: evaluateConstruction(saved),
          buildingBridge: derived.buildingBridge,
          detectedWeakSkills: derived.detectedWeakSkills,
          activeConstructionWork: null,
          pendingFocusTarget: null,
          notifications: [],
        });
      } else {
        saveGuestState(fresh);
        const derived = computeMasteryDerived(fresh, 'local-guest');
        set({
          state: fresh,
          evaluation: evaluateConstruction(fresh),
          buildingBridge: derived.buildingBridge,
          detectedWeakSkills: derived.detectedWeakSkills,
          activeConstructionWork: null,
          pendingFocusTarget: null,
          notifications: [],
        });
      }
    },
  };
});

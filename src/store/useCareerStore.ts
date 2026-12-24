import { create } from 'zustand';
import {
  createEmptyCareerState,
  localVaultRepo,
  resolveRepository,
  type BackendMode,
  type DataRepository,
} from '@/services/storageAdapter';
import { evaluateConstruction } from '@/engine/constructionEngine';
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
  notifications: UpgradeNotification[];

  // Lifecycle & Auth
  init: () => Promise<void>;
  register: (email: string, password: string, displayName: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
  dismissNotification: (id: string) => void;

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

  // Backup / Restore / Reset
  exportBackupJson: () => string;
  importBackupJson: (jsonText: string) => Promise<void>;
  resetProgress: () => Promise<void>;
}

function loadGuestState(): UserCareerState {
  try {
    const raw = localStorage.getItem(GUEST_STATE_KEY);
    if (!raw) return createEmptyCareerState();
    return { ...createEmptyCareerState(), ...JSON.parse(raw) };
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

const initialEmptyState = createEmptyCareerState();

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
    notifications: [],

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
            set({
              repo: activeRepo,
              backendMode: activeRepo.mode,
              user,
              token: savedToken,
              state: loaded,
              evaluation: evaluateConstruction(loaded),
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
        set({
          repo,
          backendMode: repo.mode,
          user: null,
          token: null,
          state: guest,
          evaluation: evaluateConstruction(guest),
          initialized: true,
          loading: false,
        });
      } catch (err) {
        const guest = loadGuestState();
        set({
          repo: localVaultRepo,
          backendMode: 'local-vault',
          state: guest,
          evaluation: evaluateConstruction(guest),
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

        set({
          repo,
          backendMode: result.mode,
          user: result.user,
          token: result.token,
          state: userState,
          evaluation: evaluateConstruction(userState),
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
        set({
          repo,
          backendMode: result.mode,
          user: result.user,
          token: result.token,
          state: userState,
          evaluation: evaluateConstruction(userState),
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
      set({
        user: null,
        token: null,
        state: guest,
        evaluation: evaluateConstruction(guest),
        error: null,
      });
    },

    clearError: () => set({ error: null }),

    dismissNotification: (id) =>
      set((s) => ({ notifications: s.notifications.filter((n) => n.id !== id) })),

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
      const { evaluation, newEvents, toasts } = applyStateAndDetectUpgrades(nextState, true);
      const finalState: UserCareerState =
        newEvents.length > 0
          ? { ...nextState, constructionEvents: [...newEvents, ...nextState.constructionEvents] }
          : nextState;

      set((s) => ({
        state: finalState,
        evaluation,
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
      const { evaluation, newEvents, toasts } = applyStateAndDetectUpgrades(nextState, true);
      const finalState: UserCareerState =
        newEvents.length > 0
          ? { ...nextState, constructionEvents: [...newEvents, ...nextState.constructionEvents] }
          : nextState;

      set((s) => ({
        state: finalState,
        evaluation,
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
      const { evaluation, newEvents, toasts } = applyStateAndDetectUpgrades(nextState, true);
      const finalState: UserCareerState =
        newEvents.length > 0
          ? { ...nextState, constructionEvents: [...newEvents, ...nextState.constructionEvents] }
          : nextState;

      set((s) => ({
        state: finalState,
        evaluation,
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
      const { evaluation, newEvents, toasts } = applyStateAndDetectUpgrades(nextState, true);
      const finalState: UserCareerState =
        newEvents.length > 0
          ? { ...nextState, constructionEvents: [...newEvents, ...nextState.constructionEvents] }
          : nextState;

      set((s) => ({
        state: finalState,
        evaluation,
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
      const { evaluation, newEvents, toasts } = applyStateAndDetectUpgrades(nextState, true);
      const finalState: UserCareerState =
        newEvents.length > 0
          ? { ...nextState, constructionEvents: [...newEvents, ...nextState.constructionEvents] }
          : nextState;

      set((s) => ({
        state: finalState,
        evaluation,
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
      const { evaluation, newEvents, toasts } = applyStateAndDetectUpgrades(nextState, true);
      const finalState: UserCareerState =
        newEvents.length > 0
          ? { ...nextState, constructionEvents: [...newEvents, ...nextState.constructionEvents] }
          : nextState;

      set((s) => ({
        state: finalState,
        evaluation,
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
      const incoming: UserCareerState = {
        ...createEmptyCareerState(),
        ...(parsed.state || parsed),
      };
      const { user, token, repo } = get();
      if (user && token) {
        const saved = await repo.importState(token, user.id, incoming);
        set({ state: saved, evaluation: evaluateConstruction(saved) });
      } else {
        saveGuestState(incoming);
        set({ state: incoming, evaluation: evaluateConstruction(incoming) });
      }
    },

    resetProgress: async () => {
      const { user, token, repo } = get();
      const fresh = createEmptyCareerState();
      if (user && token) {
        const saved = await repo.resetState(token, user.id);
        set({ state: saved, evaluation: evaluateConstruction(saved) });
      } else {
        saveGuestState(fresh);
        set({ state: fresh, evaluation: evaluateConstruction(fresh) });
      }
    },
  };
});

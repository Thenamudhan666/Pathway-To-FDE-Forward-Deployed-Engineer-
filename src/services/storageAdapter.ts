import type {
  CertificationProgress,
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
} from '@/types/fde';
import { createEmptyMasteryState, type MasteryUserState } from '@/types/learning';

export type BackendMode = 'sqlite-api' | 'supabase' | 'local-vault';

export interface AuthSessionResult {
  user: UserProfile;
  token: string;
  mode: BackendMode;
}

export interface DataRepository {
  readonly mode: BackendMode;
  checkAvailability(): Promise<boolean>;
  register(email: string, password: string, displayName: string): Promise<AuthSessionResult>;
  login(email: string, password: string): Promise<AuthSessionResult>;
  logout(token: string): Promise<void>;
  getCurrentUser(token: string): Promise<UserProfile | null>;
  loadState(token: string, userId: string): Promise<UserCareerState>;
  saveSkill(token: string, userId: string, progress: SkillProgress): Promise<void>;
  saveProject(token: string, userId: string, progress: ProjectProgress): Promise<void>;
  saveCertification(token: string, userId: string, progress: CertificationProgress): Promise<void>;
  saveLab(token: string, userId: string, progress: LabProgress): Promise<void>;
  saveInterview(token: string, userId: string, progress: InterviewProgress): Promise<void>;
  saveWeek(token: string, userId: string, progress: WeeklyPlanProgress): Promise<void>;
  saveReadiness(token: string, userId: string, assessment: ReadinessAssessment): Promise<void>;
  addSession(token: string, userId: string, session: LearningSession): Promise<void>;
  deleteSession(token: string, userId: string, sessionId: string): Promise<void>;
  addConstructionEvent(token: string, userId: string, event: ConstructionEvent): Promise<void>;
  saveSettings(token: string, userId: string, settings: UserSettings): Promise<void>;
  saveMastery(token: string, userId: string, mastery: MasteryUserState): Promise<void>;
  importState(token: string, userId: string, state: UserCareerState): Promise<UserCareerState>;
  resetState(token: string, userId: string): Promise<UserCareerState>;
}

export function createEmptyCareerState(): UserCareerState {
  return {
    skills: {},
    projects: {},
    certifications: {},
    labs: {},
    interviews: {},
    weeklyPlan: {},
    readiness: {},
    sessions: [],
    constructionEvents: [],
    settings: {
      weeklyStudyHours: 20,
      planStartDate: new Date().toISOString().slice(0, 10),
      graphicsQuality: 'high',
      lightingPreset: 'daylight',
      showBlueprintHints: true,
    },
    mastery: createEmptyMasteryState(),
  };
}

// ---------- Local API Repository (Node + SQLite) ----------

class SqliteApiRepository implements DataRepository {
  readonly mode: BackendMode = 'sqlite-api';

  private async request<T>(path: string, options: RequestInit = {}, token?: string): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string> | undefined),
    };
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(path, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `API request failed (${res.status})`);
    }
    return data as T;
  }

  async checkAvailability(): Promise<boolean> {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 1500);
      const res = await fetch('/api/health', { signal: controller.signal });
      clearTimeout(timeout);
      if (!res.ok) return false;
      const body = await res.json();
      return Boolean(body?.ok);
    } catch {
      return false;
    }
  }

  async register(email: string, password: string, displayName: string): Promise<AuthSessionResult> {
    const data = await this.request<{ user: UserProfile; token: string }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, displayName }),
    });
    return { ...data, mode: this.mode };
  }

  async login(email: string, password: string): Promise<AuthSessionResult> {
    const data = await this.request<{ user: UserProfile; token: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    return { ...data, mode: this.mode };
  }

  async logout(token: string): Promise<void> {
    await this.request('/api/auth/logout', { method: 'POST' }, token).catch(() => undefined);
  }

  async getCurrentUser(token: string): Promise<UserProfile | null> {
    try {
      const data = await this.request<{ user: UserProfile }>('/api/auth/me', {}, token);
      return data.user;
    } catch {
      return null;
    }
  }

  async loadState(token: string): Promise<UserCareerState> {
    const data = await this.request<{ state: UserCareerState }>('/api/state', {}, token);
    const empty = createEmptyCareerState();
    return {
      ...empty,
      ...data.state,
      mastery: { ...createEmptyMasteryState(), ...(data.state?.mastery || {}) },
    };
  }

  async saveSkill(token: string, _userId: string, progress: SkillProgress): Promise<void> {
    await this.request(
      `/api/state/skill/${encodeURIComponent(progress.skillId)}`,
      { method: 'PUT', body: JSON.stringify(progress) },
      token
    );
  }

  async saveProject(token: string, _userId: string, progress: ProjectProgress): Promise<void> {
    await this.request(
      `/api/state/project/${encodeURIComponent(progress.projectId)}`,
      { method: 'PUT', body: JSON.stringify(progress) },
      token
    );
  }

  async saveCertification(token: string, _userId: string, progress: CertificationProgress): Promise<void> {
    await this.request(
      `/api/state/certification/${encodeURIComponent(progress.certId)}`,
      { method: 'PUT', body: JSON.stringify(progress) },
      token
    );
  }

  async saveLab(token: string, _userId: string, progress: LabProgress): Promise<void> {
    await this.request(
      `/api/state/lab/${encodeURIComponent(progress.labId)}`,
      { method: 'PUT', body: JSON.stringify(progress) },
      token
    );
  }

  async saveInterview(token: string, _userId: string, progress: InterviewProgress): Promise<void> {
    await this.request(
      `/api/state/interview/${encodeURIComponent(progress.questionId)}`,
      { method: 'PUT', body: JSON.stringify(progress) },
      token
    );
  }

  async saveWeek(token: string, _userId: string, progress: WeeklyPlanProgress): Promise<void> {
    await this.request(
      `/api/state/week/${progress.week}`,
      { method: 'PUT', body: JSON.stringify(progress) },
      token
    );
  }

  async saveReadiness(token: string, _userId: string, assessment: ReadinessAssessment): Promise<void> {
    await this.request(
      `/api/state/readiness/${encodeURIComponent(assessment.competencyId)}`,
      { method: 'PUT', body: JSON.stringify(assessment) },
      token
    );
  }

  async addSession(token: string, _userId: string, session: LearningSession): Promise<void> {
    await this.request('/api/state/sessions', { method: 'POST', body: JSON.stringify(session) }, token);
  }

  async deleteSession(token: string, _userId: string, sessionId: string): Promise<void> {
    await this.request(`/api/state/sessions/${encodeURIComponent(sessionId)}`, { method: 'DELETE' }, token);
  }

  async addConstructionEvent(token: string, _userId: string, event: ConstructionEvent): Promise<void> {
    await this.request('/api/state/construction-events', { method: 'POST', body: JSON.stringify(event) }, token);
  }

  async saveSettings(token: string, _userId: string, settings: UserSettings): Promise<void> {
    await this.request('/api/state/settings', { method: 'PUT', body: JSON.stringify(settings) }, token);
  }

  async saveMastery(token: string, _userId: string, mastery: MasteryUserState): Promise<void> {
    await this.request('/api/state/mastery', { method: 'PUT', body: JSON.stringify(mastery) }, token);
  }

  async importState(token: string, _userId: string, state: UserCareerState): Promise<UserCareerState> {
    const data = await this.request<{ state: UserCareerState }>(
      '/api/state/import',
      { method: 'POST', body: JSON.stringify({ state }) },
      token
    );
    return data.state;
  }

  async resetState(token: string): Promise<UserCareerState> {
    const data = await this.request<{ state: UserCareerState }>('/api/state/reset', { method: 'POST' }, token);
    return data.state;
  }
}

// ---------- Local Browser Vault Fallback (multi-user persistent across refresh & logout/login) ----------

const VAULT_USERS_KEY = 'fde_ascension_vault_users_v1';
const VAULT_STATE_PREFIX = 'fde_ascension_vault_state_v1_';

interface VaultUserRecord extends UserProfile {
  passwordHash: string;
}

async function sha256Hex(input: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const bytes = new TextEncoder().encode(input);
    const buf = await crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // deterministic fallback for non-secure contexts
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

class LocalVaultRepository implements DataRepository {
  readonly mode: BackendMode = 'local-vault';

  private getUsers(): VaultUserRecord[] {
    try {
      return JSON.parse(localStorage.getItem(VAULT_USERS_KEY) || '[]');
    } catch {
      return [];
    }
  }

  private saveUsers(users: VaultUserRecord[]): void {
    localStorage.setItem(VAULT_USERS_KEY, JSON.stringify(users));
  }

  private readUserState(userId: string): UserCareerState {
    try {
      const raw = localStorage.getItem(`${VAULT_STATE_PREFIX}${userId}`);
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

  private writeUserState(userId: string, state: UserCareerState): void {
    localStorage.setItem(`${VAULT_STATE_PREFIX}${userId}`, JSON.stringify(state));
  }

  async checkAvailability(): Promise<boolean> {
    return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
  }

  async register(email: string, password: string, displayName: string): Promise<AuthSessionResult> {
    const normEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normEmail)) {
      throw new Error('Please enter a valid email address.');
    }
    if (password.length < 6) {
      throw new Error('Password must be at least 6 characters.');
    }
    const users = this.getUsers();
    if (users.some((u) => u.email === normEmail)) {
      throw new Error('An account with this email already exists.');
    }
    const id = `local-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    const passwordHash = await sha256Hex(`${normEmail}::${password}`);
    const user: VaultUserRecord = {
      id,
      email: normEmail,
      displayName: displayName.trim() || normEmail.split('@')[0],
      createdAt: new Date().toISOString(),
      passwordHash,
    };
    this.saveUsers([...users, user]);
    this.writeUserState(id, createEmptyCareerState());
    return {
      user: { id: user.id, email: user.email, displayName: user.displayName, createdAt: user.createdAt },
      token: `vault:${id}`,
      mode: this.mode,
    };
  }

  async login(email: string, password: string): Promise<AuthSessionResult> {
    const normEmail = email.trim().toLowerCase();
    const passwordHash = await sha256Hex(`${normEmail}::${password}`);
    const user = this.getUsers().find((u) => u.email === normEmail && u.passwordHash === passwordHash);
    if (!user) {
      throw new Error('Invalid email or password.');
    }
    return {
      user: { id: user.id, email: user.email, displayName: user.displayName, createdAt: user.createdAt },
      token: `vault:${user.id}`,
      mode: this.mode,
    };
  }

  async logout(): Promise<void> {
    // Vault retains user's state under their account key; session token simply cleared client-side.
  }

  async getCurrentUser(token: string): Promise<UserProfile | null> {
    if (!token.startsWith('vault:')) return null;
    const id = token.slice('vault:'.length);
    const u = this.getUsers().find((rec) => rec.id === id);
    if (!u) return null;
    return { id: u.id, email: u.email, displayName: u.displayName, createdAt: u.createdAt };
  }

  async loadState(_token: string, userId: string): Promise<UserCareerState> {
    return this.readUserState(userId);
  }

  async saveSkill(_token: string, userId: string, progress: SkillProgress): Promise<void> {
    const st = this.readUserState(userId);
    st.skills[progress.skillId] = progress;
    this.writeUserState(userId, st);
  }

  async saveProject(_token: string, userId: string, progress: ProjectProgress): Promise<void> {
    const st = this.readUserState(userId);
    st.projects[progress.projectId] = progress;
    this.writeUserState(userId, st);
  }

  async saveCertification(_token: string, userId: string, progress: CertificationProgress): Promise<void> {
    const st = this.readUserState(userId);
    st.certifications[progress.certId] = progress;
    this.writeUserState(userId, st);
  }

  async saveLab(_token: string, userId: string, progress: LabProgress): Promise<void> {
    const st = this.readUserState(userId);
    st.labs[progress.labId] = progress;
    this.writeUserState(userId, st);
  }

  async saveInterview(_token: string, userId: string, progress: InterviewProgress): Promise<void> {
    const st = this.readUserState(userId);
    st.interviews[progress.questionId] = progress;
    this.writeUserState(userId, st);
  }

  async saveWeek(_token: string, userId: string, progress: WeeklyPlanProgress): Promise<void> {
    const st = this.readUserState(userId);
    st.weeklyPlan[progress.week] = progress;
    this.writeUserState(userId, st);
  }

  async saveReadiness(_token: string, userId: string, assessment: ReadinessAssessment): Promise<void> {
    const st = this.readUserState(userId);
    st.readiness[assessment.competencyId] = assessment;
    this.writeUserState(userId, st);
  }

  async addSession(_token: string, userId: string, session: LearningSession): Promise<void> {
    const st = this.readUserState(userId);
    st.sessions = [session, ...st.sessions.filter((s) => s.id !== session.id)];
    this.writeUserState(userId, st);
  }

  async deleteSession(_token: string, userId: string, sessionId: string): Promise<void> {
    const st = this.readUserState(userId);
    st.sessions = st.sessions.filter((s) => s.id !== sessionId);
    this.writeUserState(userId, st);
  }

  async addConstructionEvent(_token: string, userId: string, event: ConstructionEvent): Promise<void> {
    const st = this.readUserState(userId);
    if (!st.constructionEvents.some((e) => e.id === event.id)) {
      st.constructionEvents = [event, ...st.constructionEvents];
      this.writeUserState(userId, st);
    }
  }

  async saveSettings(_token: string, userId: string, settings: UserSettings): Promise<void> {
    const st = this.readUserState(userId);
    st.settings = settings;
    this.writeUserState(userId, st);
  }

  async saveMastery(_token: string, userId: string, mastery: MasteryUserState): Promise<void> {
    const st = this.readUserState(userId);
    st.mastery = mastery;
    this.writeUserState(userId, st);
  }

  async importState(_token: string, userId: string, state: UserCareerState): Promise<UserCareerState> {
    const merged = { ...createEmptyCareerState(), ...state };
    this.writeUserState(userId, merged);
    return merged;
  }

  async resetState(_token: string, userId: string): Promise<UserCareerState> {
    const fresh = createEmptyCareerState();
    this.writeUserState(userId, fresh);
    return fresh;
  }
}

export const sqliteApiRepo = new SqliteApiRepository();
export const localVaultRepo = new LocalVaultRepository();

export async function resolveRepository(): Promise<DataRepository> {
  const apiUp = await sqliteApiRepo.checkAvailability();
  return apiUp ? sqliteApiRepo : localVaultRepo;
}

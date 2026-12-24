import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '..', 'data');
fs.mkdirSync(DATA_DIR, { recursive: true });

const DB_PATH = process.env.FDE_DB_PATH || path.join(DATA_DIR, 'fde-ascension.db');
const PORT = Number(process.env.PORT || 3001);
function isAllowedOrigin(origin) {
  if (!origin) return false;
  return /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
}

const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    display_name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    password_salt TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS auth_sessions (
    token_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS skill_progress (
    user_id TEXT NOT NULL,
    skill_id TEXT NOT NULL,
    status TEXT NOT NULL,
    proficiency INTEGER NOT NULL,
    completion_date TEXT,
    evidence_links TEXT NOT NULL DEFAULT '[]',
    github_url TEXT,
    notes TEXT NOT NULL DEFAULT '',
    updated_at TEXT NOT NULL,
    PRIMARY KEY (user_id, skill_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS project_progress (
    user_id TEXT NOT NULL,
    project_id TEXT NOT NULL,
    status TEXT NOT NULL,
    completed_stages TEXT NOT NULL DEFAULT '[]',
    production_checklist TEXT NOT NULL DEFAULT '{}',
    github_url TEXT NOT NULL DEFAULT '',
    live_url TEXT NOT NULL DEFAULT '',
    notes TEXT NOT NULL DEFAULT '',
    completed_date TEXT,
    updated_at TEXT NOT NULL,
    PRIMARY KEY (user_id, project_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS certification_progress (
    user_id TEXT NOT NULL,
    cert_id TEXT NOT NULL,
    status TEXT NOT NULL,
    scheduled_date TEXT,
    passed_date TEXT,
    credential_url TEXT,
    confirmed_passed INTEGER NOT NULL DEFAULT 0,
    notes TEXT NOT NULL DEFAULT '',
    updated_at TEXT NOT NULL,
    PRIMARY KEY (user_id, cert_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS lab_progress (
    user_id TEXT NOT NULL,
    lab_id TEXT NOT NULL,
    completed INTEGER NOT NULL DEFAULT 0,
    checked_items TEXT NOT NULL DEFAULT '[]',
    evidence_url TEXT NOT NULL DEFAULT '',
    time_spent_minutes INTEGER NOT NULL DEFAULT 0,
    notes TEXT NOT NULL DEFAULT '',
    completed_at TEXT,
    updated_at TEXT NOT NULL,
    PRIMARY KEY (user_id, lab_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS interview_progress (
    user_id TEXT NOT NULL,
    question_id TEXT NOT NULL,
    status TEXT NOT NULL,
    practice_count INTEGER NOT NULL DEFAULT 0,
    last_practiced_at TEXT,
    notes TEXT NOT NULL DEFAULT '',
    updated_at TEXT NOT NULL,
    PRIMARY KEY (user_id, question_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS weekly_plan_progress (
    user_id TEXT NOT NULL,
    week_number INTEGER NOT NULL,
    completed INTEGER NOT NULL DEFAULT 0,
    actual_hours REAL NOT NULL DEFAULT 0,
    notes TEXT NOT NULL DEFAULT '',
    completed_at TEXT,
    updated_at TEXT NOT NULL,
    PRIMARY KEY (user_id, week_number),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS readiness_assessments (
    user_id TEXT NOT NULL,
    competency_id TEXT NOT NULL,
    score INTEGER NOT NULL DEFAULT 0,
    evidence_summary TEXT NOT NULL DEFAULT '',
    evidence_links TEXT NOT NULL DEFAULT '[]',
    verified_by_self_audit INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL,
    PRIMARY KEY (user_id, competency_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS learning_sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    session_date TEXT NOT NULL,
    wing_id TEXT NOT NULL,
    duration_minutes INTEGER NOT NULL,
    topic TEXT NOT NULL,
    skill_id TEXT,
    reflection TEXT NOT NULL DEFAULT '',
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS construction_events (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    timestamp TEXT NOT NULL,
    type TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    stage INTEGER,
    wing_id TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS user_settings (
    user_id TEXT PRIMARY KEY,
    weekly_study_hours REAL NOT NULL DEFAULT 20,
    plan_start_date TEXT NOT NULL,
    graphics_quality TEXT NOT NULL DEFAULT 'high',
    lighting_preset TEXT NOT NULL DEFAULT 'daylight',
    show_blueprint_hints INTEGER NOT NULL DEFAULT 1,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS user_mastery_state (
    user_id TEXT PRIMARY KEY,
    payload TEXT NOT NULL DEFAULT '{}',
    updated_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );
`);

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash: derived, salt };
}

function verifyPassword(password, salt, expectedHash) {
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function createSession(userId) {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(rawToken);
  const now = new Date();
  const expires = new Date(now.getTime() + 1000 * 60 * 60 * 24 * 30);
  db.prepare(
    'INSERT INTO auth_sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)'
  ).run(tokenHash, userId, expires.toISOString(), now.toISOString());
  return rawToken;
}

function getUserFromRequest(req) {
  const header = req.headers.authorization || '';
  const match = /^Bearer\s+([a-f0-9]{64})$/i.exec(header);
  if (!match) return null;
  const tokenHash = hashToken(match[1]);
  const row = db
    .prepare(
      `SELECT u.id, u.email, u.display_name, u.created_at, s.expires_at
       FROM auth_sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ?`
    )
    .get(tokenHash);
  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    db.prepare('DELETE FROM auth_sessions WHERE token_hash = ?').run(tokenHash);
    return null;
  }
  return {
    id: row.id,
    email: row.email,
    displayName: row.display_name,
    createdAt: row.created_at,
    tokenHash,
  };
}

function safeParseJson(str, fallback) {
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

function defaultSettings() {
  return {
    weeklyStudyHours: 20,
    planStartDate: new Date().toISOString().slice(0, 10),
    graphicsQuality: 'high',
    lightingPreset: 'daylight',
    showBlueprintHints: true,
  };
}

function loadUserState(userId) {
  const skills = {};
  for (const r of db.prepare('SELECT * FROM skill_progress WHERE user_id = ?').all(userId)) {
    skills[r.skill_id] = {
      skillId: r.skill_id,
      status: r.status,
      proficiency: r.proficiency,
      completionDate: r.completion_date || undefined,
      evidenceLinks: safeParseJson(r.evidence_links, []),
      githubUrl: r.github_url || undefined,
      notes: r.notes,
      updatedAt: r.updated_at,
    };
  }

  const projects = {};
  for (const r of db.prepare('SELECT * FROM project_progress WHERE user_id = ?').all(userId)) {
    projects[r.project_id] = {
      projectId: r.project_id,
      status: r.status,
      completedStages: safeParseJson(r.completed_stages, []),
      productionChecklist: safeParseJson(r.production_checklist, {}),
      githubUrl: r.github_url,
      liveUrl: r.live_url,
      notes: r.notes,
      completedDate: r.completed_date || undefined,
      updatedAt: r.updated_at,
    };
  }

  const certifications = {};
  for (const r of db.prepare('SELECT * FROM certification_progress WHERE user_id = ?').all(userId)) {
    certifications[r.cert_id] = {
      certId: r.cert_id,
      status: r.status,
      scheduledDate: r.scheduled_date || undefined,
      passedDate: r.passed_date || undefined,
      credentialUrl: r.credential_url || undefined,
      confirmedPassed: Boolean(r.confirmed_passed),
      notes: r.notes,
      updatedAt: r.updated_at,
    };
  }

  const labs = {};
  for (const r of db.prepare('SELECT * FROM lab_progress WHERE user_id = ?').all(userId)) {
    labs[r.lab_id] = {
      labId: r.lab_id,
      completed: Boolean(r.completed),
      checkedItems: safeParseJson(r.checked_items, []),
      evidenceUrl: r.evidence_url,
      timeSpentMinutes: r.time_spent_minutes,
      notes: r.notes,
      completedAt: r.completed_at || undefined,
      updatedAt: r.updated_at,
    };
  }

  const interviews = {};
  for (const r of db.prepare('SELECT * FROM interview_progress WHERE user_id = ?').all(userId)) {
    interviews[r.question_id] = {
      questionId: r.question_id,
      status: r.status,
      practiceCount: r.practice_count,
      lastPracticedAt: r.last_practiced_at || undefined,
      notes: r.notes,
      updatedAt: r.updated_at,
    };
  }

  const weeklyPlan = {};
  for (const r of db.prepare('SELECT * FROM weekly_plan_progress WHERE user_id = ?').all(userId)) {
    weeklyPlan[r.week_number] = {
      week: r.week_number,
      completed: Boolean(r.completed),
      actualHours: r.actual_hours,
      notes: r.notes,
      completedAt: r.completed_at || undefined,
      updatedAt: r.updated_at,
    };
  }

  const readiness = {};
  for (const r of db.prepare('SELECT * FROM readiness_assessments WHERE user_id = ?').all(userId)) {
    readiness[r.competency_id] = {
      competencyId: r.competency_id,
      score: r.score,
      evidenceSummary: r.evidence_summary,
      evidenceLinks: safeParseJson(r.evidence_links, []),
      verifiedBySelfAudit: Boolean(r.verified_by_self_audit),
      updatedAt: r.updated_at,
    };
  }

  const sessions = db
    .prepare('SELECT * FROM learning_sessions WHERE user_id = ? ORDER BY session_date DESC')
    .all(userId)
    .map((r) => ({
      id: r.id,
      date: r.session_date,
      wingId: r.wing_id,
      durationMinutes: r.duration_minutes,
      topic: r.topic,
      skillId: r.skill_id || undefined,
      reflection: r.reflection,
    }));

  const constructionEvents = db
    .prepare('SELECT * FROM construction_events WHERE user_id = ? ORDER BY timestamp DESC')
    .all(userId)
    .map((r) => ({
      id: r.id,
      timestamp: r.timestamp,
      type: r.type,
      title: r.title,
      description: r.description,
      stage: r.stage ?? undefined,
      wingId: r.wing_id || undefined,
    }));

  const settingsRow = db.prepare('SELECT * FROM user_settings WHERE user_id = ?').get(userId);
  const settings = settingsRow
    ? {
        weeklyStudyHours: settingsRow.weekly_study_hours,
        planStartDate: settingsRow.plan_start_date,
        graphicsQuality: settingsRow.graphics_quality,
        lightingPreset: settingsRow.lighting_preset,
        showBlueprintHints: Boolean(settingsRow.show_blueprint_hints),
      }
    : defaultSettings();

  const masteryRow = db.prepare('SELECT payload FROM user_mastery_state WHERE user_id = ?').get(userId);
  const mastery = masteryRow
    ? safeParseJson(masteryRow.payload, {})
    : {
        resourceProgress: {},
        problemAttempts: [],
        labSubmissions: {},
        assessmentResults: [],
        revisionSchedules: {},
        weeklyTasks: [],
        weakSkills: [],
        moduleNotes: {},
        verificationGates: {},
      };

  return {
    skills,
    projects,
    certifications,
    labs,
    interviews,
    weeklyPlan,
    readiness,
    sessions,
    constructionEvents,
    settings,
    mastery,
  };
}

function sendJson(req, res, status, payload) {
  const origin = req.headers.origin;
  if (isAllowedOrigin(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.writeHead(status);
  res.end(JSON.stringify(payload));
}

function readJsonBody(req, maxBytes = 2 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (chunks.length === 0) return resolve({});
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', reject);
  });
}

function validateEmail(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

const server = http.createServer(async (req, res) => {
  try {
    if (req.method === 'OPTIONS') {
      return sendJson(req, res, 204, {});
    }

    const url = new URL(req.url || '/', `http://localhost:${PORT}`);
    const pathname = url.pathname;

    if (req.method === 'GET' && pathname === '/api/health') {
      return sendJson(req, res, 200, {
        ok: true,
        engine: 'sqlite',
        timestamp: new Date().toISOString(),
      });
    }

    // AUTH ROUTES
    if (req.method === 'POST' && pathname === '/api/auth/register') {
      const body = await readJsonBody(req);
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');
      const displayName = String(body.displayName || '').trim() || email.split('@')[0];

      if (!validateEmail(email)) {
        return sendJson(req, res, 400, { error: 'Please provide a valid email address.' });
      }
      if (password.length < 6) {
        return sendJson(req, res, 400, { error: 'Password must be at least 6 characters.' });
      }

      const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
      if (existing) {
        return sendJson(req, res, 409, { error: 'An account with this email already exists.' });
      }

      const id = crypto.randomUUID();
      const now = new Date().toISOString();
      const { hash, salt } = hashPassword(password);

      db.prepare(
        'INSERT INTO users (id, email, display_name, password_hash, password_salt, created_at) VALUES (?, ?, ?, ?, ?, ?)'
      ).run(id, email, displayName.slice(0, 80), hash, salt, now);

      const def = defaultSettings();
      db.prepare(
        'INSERT INTO user_settings (user_id, weekly_study_hours, plan_start_date, graphics_quality, lighting_preset, show_blueprint_hints) VALUES (?, ?, ?, ?, ?, ?)'
      ).run(id, def.weeklyStudyHours, def.planStartDate, def.graphicsQuality, def.lightingPreset, 1);

      const token = createSession(id);
      return sendJson(req, res, 201, {
        token,
        user: { id, email, displayName: displayName.slice(0, 80), createdAt: now },
      });
    }

    if (req.method === 'POST' && pathname === '/api/auth/login') {
      const body = await readJsonBody(req);
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');

      const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
      if (!user || !verifyPassword(password, user.password_salt, user.password_hash)) {
        return sendJson(req, res, 401, { error: 'Invalid email or password.' });
      }

      const token = createSession(user.id);
      return sendJson(req, res, 200, {
        token,
        user: {
          id: user.id,
          email: user.email,
          displayName: user.display_name,
          createdAt: user.created_at,
        },
      });
    }

    // AUTHENTICATED ROUTES
    const authUser = getUserFromRequest(req);
    if (!authUser) {
      return sendJson(req, res, 401, { error: 'Authentication required.' });
    }

    if (req.method === 'POST' && pathname === '/api/auth/logout') {
      db.prepare('DELETE FROM auth_sessions WHERE token_hash = ?').run(authUser.tokenHash);
      return sendJson(req, res, 200, { ok: true });
    }

    if (req.method === 'GET' && pathname === '/api/auth/me') {
      return sendJson(req, res, 200, {
        user: {
          id: authUser.id,
          email: authUser.email,
          displayName: authUser.displayName,
          createdAt: authUser.createdAt,
        },
      });
    }

    if (req.method === 'GET' && pathname === '/api/state') {
      return sendJson(req, res, 200, { state: loadUserState(authUser.id) });
    }

    // Skill upsert
    if (req.method === 'PUT' && pathname.startsWith('/api/state/skill/')) {
      const skillId = decodeURIComponent(pathname.slice('/api/state/skill/'.length));
      const b = await readJsonBody(req);
      const now = new Date().toISOString();
      db.prepare(
        `INSERT INTO skill_progress (user_id, skill_id, status, proficiency, completion_date, evidence_links, github_url, notes, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(user_id, skill_id) DO UPDATE SET
           status = excluded.status,
           proficiency = excluded.proficiency,
           completion_date = excluded.completion_date,
           evidence_links = excluded.evidence_links,
           github_url = excluded.github_url,
           notes = excluded.notes,
           updated_at = excluded.updated_at`
      ).run(
        authUser.id,
        skillId,
        String(b.status || 'Not Started'),
        Math.max(0, Math.min(5, Number(b.proficiency || 0))),
        b.completionDate || null,
        JSON.stringify(Array.isArray(b.evidenceLinks) ? b.evidenceLinks : []),
        b.githubUrl || null,
        String(b.notes || ''),
        now
      );
      return sendJson(req, res, 200, { ok: true, updatedAt: now });
    }

    // Project upsert
    if (req.method === 'PUT' && pathname.startsWith('/api/state/project/')) {
      const projectId = decodeURIComponent(pathname.slice('/api/state/project/'.length));
      const b = await readJsonBody(req);
      const now = new Date().toISOString();
      db.prepare(
        `INSERT INTO project_progress (user_id, project_id, status, completed_stages, production_checklist, github_url, live_url, notes, completed_date, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(user_id, project_id) DO UPDATE SET
           status = excluded.status,
           completed_stages = excluded.completed_stages,
           production_checklist = excluded.production_checklist,
           github_url = excluded.github_url,
           live_url = excluded.live_url,
           notes = excluded.notes,
           completed_date = excluded.completed_date,
           updated_at = excluded.updated_at`
      ).run(
        authUser.id,
        projectId,
        String(b.status || 'Not Started'),
        JSON.stringify(Array.isArray(b.completedStages) ? b.completedStages : []),
        JSON.stringify(b.productionChecklist && typeof b.productionChecklist === 'object' ? b.productionChecklist : {}),
        String(b.githubUrl || ''),
        String(b.liveUrl || ''),
        String(b.notes || ''),
        b.completedDate || null,
        now
      );
      return sendJson(req, res, 200, { ok: true, updatedAt: now });
    }

    // Certification upsert
    if (req.method === 'PUT' && pathname.startsWith('/api/state/certification/')) {
      const certId = decodeURIComponent(pathname.slice('/api/state/certification/'.length));
      const b = await readJsonBody(req);
      const now = new Date().toISOString();
      db.prepare(
        `INSERT INTO certification_progress (user_id, cert_id, status, scheduled_date, passed_date, credential_url, confirmed_passed, notes, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(user_id, cert_id) DO UPDATE SET
           status = excluded.status,
           scheduled_date = excluded.scheduled_date,
           passed_date = excluded.passed_date,
           credential_url = excluded.credential_url,
           confirmed_passed = excluded.confirmed_passed,
           notes = excluded.notes,
           updated_at = excluded.updated_at`
      ).run(
        authUser.id,
        certId,
        String(b.status || 'Interested'),
        b.scheduledDate || null,
        b.passedDate || null,
        b.credentialUrl || null,
        b.confirmedPassed ? 1 : 0,
        String(b.notes || ''),
        now
      );
      return sendJson(req, res, 200, { ok: true, updatedAt: now });
    }

    // Lab upsert
    if (req.method === 'PUT' && pathname.startsWith('/api/state/lab/')) {
      const labId = decodeURIComponent(pathname.slice('/api/state/lab/'.length));
      const b = await readJsonBody(req);
      const now = new Date().toISOString();
      db.prepare(
        `INSERT INTO lab_progress (user_id, lab_id, completed, checked_items, evidence_url, time_spent_minutes, notes, completed_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(user_id, lab_id) DO UPDATE SET
           completed = excluded.completed,
           checked_items = excluded.checked_items,
           evidence_url = excluded.evidence_url,
           time_spent_minutes = excluded.time_spent_minutes,
           notes = excluded.notes,
           completed_at = excluded.completed_at,
           updated_at = excluded.updated_at`
      ).run(
        authUser.id,
        labId,
        b.completed ? 1 : 0,
        JSON.stringify(Array.isArray(b.checkedItems) ? b.checkedItems : []),
        String(b.evidenceUrl || ''),
        Number(b.timeSpentMinutes || 0),
        String(b.notes || ''),
        b.completedAt || null,
        now
      );
      return sendJson(req, res, 200, { ok: true, updatedAt: now });
    }

    // Interview upsert
    if (req.method === 'PUT' && pathname.startsWith('/api/state/interview/')) {
      const questionId = decodeURIComponent(pathname.slice('/api/state/interview/'.length));
      const b = await readJsonBody(req);
      const now = new Date().toISOString();
      db.prepare(
        `INSERT INTO interview_progress (user_id, question_id, status, practice_count, last_practiced_at, notes, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(user_id, question_id) DO UPDATE SET
           status = excluded.status,
           practice_count = excluded.practice_count,
           last_practiced_at = excluded.last_practiced_at,
           notes = excluded.notes,
           updated_at = excluded.updated_at`
      ).run(
        authUser.id,
        questionId,
        String(b.status || 'Not Practiced'),
        Number(b.practiceCount || 0),
        b.lastPracticedAt || null,
        String(b.notes || ''),
        now
      );
      return sendJson(req, res, 200, { ok: true, updatedAt: now });
    }

    // Weekly plan upsert
    if (req.method === 'PUT' && pathname.startsWith('/api/state/week/')) {
      const weekNum = Number(pathname.slice('/api/state/week/'.length));
      if (!Number.isInteger(weekNum) || weekNum < 1 || weekNum > 52) {
        return sendJson(req, res, 400, { error: 'Invalid week number.' });
      }
      const b = await readJsonBody(req);
      const now = new Date().toISOString();
      db.prepare(
        `INSERT INTO weekly_plan_progress (user_id, week_number, completed, actual_hours, notes, completed_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(user_id, week_number) DO UPDATE SET
           completed = excluded.completed,
           actual_hours = excluded.actual_hours,
           notes = excluded.notes,
           completed_at = excluded.completed_at,
           updated_at = excluded.updated_at`
      ).run(
        authUser.id,
        weekNum,
        b.completed ? 1 : 0,
        Number(b.actualHours || 0),
        String(b.notes || ''),
        b.completedAt || null,
        now
      );
      return sendJson(req, res, 200, { ok: true, updatedAt: now });
    }

    // Readiness assessment upsert
    if (req.method === 'PUT' && pathname.startsWith('/api/state/readiness/')) {
      const compId = decodeURIComponent(pathname.slice('/api/state/readiness/'.length));
      const b = await readJsonBody(req);
      const now = new Date().toISOString();
      db.prepare(
        `INSERT INTO readiness_assessments (user_id, competency_id, score, evidence_summary, evidence_links, verified_by_self_audit, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(user_id, competency_id) DO UPDATE SET
           score = excluded.score,
           evidence_summary = excluded.evidence_summary,
           evidence_links = excluded.evidence_links,
           verified_by_self_audit = excluded.verified_by_self_audit,
           updated_at = excluded.updated_at`
      ).run(
        authUser.id,
        compId,
        Math.max(0, Math.min(5, Number(b.score || 0))),
        String(b.evidenceSummary || ''),
        JSON.stringify(Array.isArray(b.evidenceLinks) ? b.evidenceLinks : []),
        b.verifiedBySelfAudit ? 1 : 0,
        now
      );
      return sendJson(req, res, 200, { ok: true, updatedAt: now });
    }

    // Learning sessions
    if (req.method === 'POST' && pathname === '/api/state/sessions') {
      const b = await readJsonBody(req);
      const id = b.id || crypto.randomUUID();
      db.prepare(
        `INSERT OR REPLACE INTO learning_sessions (id, user_id, session_date, wing_id, duration_minutes, topic, skill_id, reflection)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        id,
        authUser.id,
        String(b.date || new Date().toISOString()),
        String(b.wingId || 'sde'),
        Math.max(1, Number(b.durationMinutes || 30)),
        String(b.topic || 'Study Session'),
        b.skillId || null,
        String(b.reflection || '')
      );
      return sendJson(req, res, 201, { ok: true, id });
    }

    if (req.method === 'DELETE' && pathname.startsWith('/api/state/sessions/')) {
      const id = decodeURIComponent(pathname.slice('/api/state/sessions/'.length));
      db.prepare('DELETE FROM learning_sessions WHERE id = ? AND user_id = ?').run(id, authUser.id);
      return sendJson(req, res, 200, { ok: true });
    }

    // Construction events
    if (req.method === 'POST' && pathname === '/api/state/construction-events') {
      const b = await readJsonBody(req);
      const id = b.id || crypto.randomUUID();
      db.prepare(
        `INSERT OR IGNORE INTO construction_events (id, user_id, timestamp, type, title, description, stage, wing_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        id,
        authUser.id,
        String(b.timestamp || new Date().toISOString()),
        String(b.type || 'component'),
        String(b.title || ''),
        String(b.description || ''),
        b.stage ?? null,
        b.wingId || null
      );
      return sendJson(req, res, 201, { ok: true, id });
    }

    // Settings
    if (req.method === 'PUT' && pathname === '/api/state/settings') {
      const b = await readJsonBody(req);
      const def = defaultSettings();
      db.prepare(
        `INSERT INTO user_settings (user_id, weekly_study_hours, plan_start_date, graphics_quality, lighting_preset, show_blueprint_hints)
         VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT(user_id) DO UPDATE SET
           weekly_study_hours = excluded.weekly_study_hours,
           plan_start_date = excluded.plan_start_date,
           graphics_quality = excluded.graphics_quality,
           lighting_preset = excluded.lighting_preset,
           show_blueprint_hints = excluded.show_blueprint_hints`
      ).run(
        authUser.id,
        Math.max(2, Math.min(80, Number(b.weeklyStudyHours || def.weeklyStudyHours))),
        String(b.planStartDate || def.planStartDate),
        String(b.graphicsQuality || def.graphicsQuality),
        String(b.lightingPreset || def.lightingPreset),
        b.showBlueprintHints ? 1 : 0
      );
      return sendJson(req, res, 200, { ok: true });
    }

    // Save mastery learning/practice/revision state
    if (req.method === 'PUT' && pathname === '/api/state/mastery') {
      const b = await readJsonBody(req);
      const now = new Date().toISOString();
      db.prepare(
        `INSERT INTO user_mastery_state (user_id, payload, updated_at)
         VALUES (?, ?, ?)
         ON CONFLICT(user_id) DO UPDATE SET
           payload = excluded.payload,
           updated_at = excluded.updated_at`
      ).run(authUser.id, JSON.stringify(b || {}), now);
      return sendJson(req, res, 200, { ok: true });
    }

    // Bulk import / restore
    if (req.method === 'POST' && pathname === '/api/state/import') {
      const b = await readJsonBody(req);
      const st = b.state || b;
      db.exec('BEGIN');
      try {
        const tables = [
          'skill_progress',
          'project_progress',
          'certification_progress',
          'lab_progress',
          'interview_progress',
          'weekly_plan_progress',
          'readiness_assessments',
          'learning_sessions',
          'construction_events',
          'user_mastery_state',
        ];
        for (const t of tables) {
          db.prepare(`DELETE FROM ${t} WHERE user_id = ?`).run(authUser.id);
        }

        const now = new Date().toISOString();
        for (const [skillId, s] of Object.entries(st.skills || {})) {
          db.prepare(
            `INSERT INTO skill_progress (user_id, skill_id, status, proficiency, completion_date, evidence_links, github_url, notes, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
          ).run(
            authUser.id,
            skillId,
            String(s.status || 'Not Started'),
            Number(s.proficiency || 0),
            s.completionDate || null,
            JSON.stringify(s.evidenceLinks || []),
            s.githubUrl || null,
            String(s.notes || ''),
            s.updatedAt || now
          );
        }

        for (const [projectId, p] of Object.entries(st.projects || {})) {
          db.prepare(
            `INSERT INTO project_progress (user_id, project_id, status, completed_stages, production_checklist, github_url, live_url, notes, completed_date, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          ).run(
            authUser.id,
            projectId,
            String(p.status || 'Not Started'),
            JSON.stringify(p.completedStages || []),
            JSON.stringify(p.productionChecklist || {}),
            String(p.githubUrl || ''),
            String(p.liveUrl || ''),
            String(p.notes || ''),
            p.completedDate || null,
            p.updatedAt || now
          );
        }

        for (const [certId, c] of Object.entries(st.certifications || {})) {
          db.prepare(
            `INSERT INTO certification_progress (user_id, cert_id, status, scheduled_date, passed_date, credential_url, confirmed_passed, notes, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
          ).run(
            authUser.id,
            certId,
            String(c.status || 'Interested'),
            c.scheduledDate || null,
            c.passedDate || null,
            c.credentialUrl || null,
            c.confirmedPassed ? 1 : 0,
            String(c.notes || ''),
            c.updatedAt || now
          );
        }

        for (const [labId, l] of Object.entries(st.labs || {})) {
          db.prepare(
            `INSERT INTO lab_progress (user_id, lab_id, completed, checked_items, evidence_url, time_spent_minutes, notes, completed_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
          ).run(
            authUser.id,
            labId,
            l.completed ? 1 : 0,
            JSON.stringify(l.checkedItems || []),
            String(l.evidenceUrl || ''),
            Number(l.timeSpentMinutes || 0),
            String(l.notes || ''),
            l.completedAt || null,
            l.updatedAt || now
          );
        }

        for (const [qId, q] of Object.entries(st.interviews || {})) {
          db.prepare(
            `INSERT INTO interview_progress (user_id, question_id, status, practice_count, last_practiced_at, notes, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?)`
          ).run(
            authUser.id,
            qId,
            String(q.status || 'Not Practiced'),
            Number(q.practiceCount || 0),
            q.lastPracticedAt || null,
            String(q.notes || ''),
            q.updatedAt || now
          );
        }

        for (const [wk, w] of Object.entries(st.weeklyPlan || {})) {
          db.prepare(
            `INSERT INTO weekly_plan_progress (user_id, week_number, completed, actual_hours, notes, completed_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?)`
          ).run(
            authUser.id,
            Number(wk),
            w.completed ? 1 : 0,
            Number(w.actualHours || 0),
            String(w.notes || ''),
            w.completedAt || null,
            w.updatedAt || now
          );
        }

        for (const [cId, r] of Object.entries(st.readiness || {})) {
          db.prepare(
            `INSERT INTO readiness_assessments (user_id, competency_id, score, evidence_summary, evidence_links, verified_by_self_audit, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?)`
          ).run(
            authUser.id,
            cId,
            Number(r.score || 0),
            String(r.evidenceSummary || ''),
            JSON.stringify(r.evidenceLinks || []),
            r.verifiedBySelfAudit ? 1 : 0,
            r.updatedAt || now
          );
        }

        for (const sess of st.sessions || []) {
          db.prepare(
            `INSERT INTO learning_sessions (id, user_id, session_date, wing_id, duration_minutes, topic, skill_id, reflection)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
          ).run(
            sess.id || crypto.randomUUID(),
            authUser.id,
            String(sess.date || now),
            String(sess.wingId || 'sde'),
            Number(sess.durationMinutes || 30),
            String(sess.topic || 'Study Session'),
            sess.skillId || null,
            String(sess.reflection || '')
          );
        }

        for (const ev of st.constructionEvents || []) {
          db.prepare(
            `INSERT INTO construction_events (id, user_id, timestamp, type, title, description, stage, wing_id)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
          ).run(
            ev.id || crypto.randomUUID(),
            authUser.id,
            String(ev.timestamp || now),
            String(ev.type || 'component'),
            String(ev.title || ''),
            String(ev.description || ''),
            ev.stage ?? null,
            ev.wingId || null
          );
        }

        if (st.settings) {
          const def = defaultSettings();
          db.prepare(
            `INSERT INTO user_settings (user_id, weekly_study_hours, plan_start_date, graphics_quality, lighting_preset, show_blueprint_hints)
             VALUES (?, ?, ?, ?, ?, ?)
             ON CONFLICT(user_id) DO UPDATE SET
               weekly_study_hours = excluded.weekly_study_hours,
               plan_start_date = excluded.plan_start_date,
               graphics_quality = excluded.graphics_quality,
               lighting_preset = excluded.lighting_preset,
               show_blueprint_hints = excluded.show_blueprint_hints`
          ).run(
            authUser.id,
            Number(st.settings.weeklyStudyHours || def.weeklyStudyHours),
            String(st.settings.planStartDate || def.planStartDate),
            String(st.settings.graphicsQuality || def.graphicsQuality),
            String(st.settings.lightingPreset || def.lightingPreset),
            st.settings.showBlueprintHints ? 1 : 0
          );
        }
        if (st.mastery) {
          db.prepare(
            `INSERT INTO user_mastery_state (user_id, payload, updated_at)
             VALUES (?, ?, ?)
             ON CONFLICT(user_id) DO UPDATE SET
               payload = excluded.payload,
               updated_at = excluded.updated_at`
          ).run(authUser.id, JSON.stringify(st.mastery), now);
        }
        db.exec('COMMIT');
        return sendJson(req, res, 200, { ok: true, state: loadUserState(authUser.id) });
      } catch (err) {
        db.exec('ROLLBACK');
        throw err;
      }
    }

    // Reset all progress for current user
    if (req.method === 'POST' && pathname === '/api/state/reset') {
      db.exec('BEGIN');
      try {
        for (const t of [
          'skill_progress',
          'project_progress',
          'certification_progress',
          'lab_progress',
          'interview_progress',
          'weekly_plan_progress',
          'readiness_assessments',
          'learning_sessions',
          'construction_events',
          'user_mastery_state',
        ]) {
          db.prepare(`DELETE FROM ${t} WHERE user_id = ?`).run(authUser.id);
        }
        if (st.mastery) {
          db.prepare(
            `INSERT INTO user_mastery_state (user_id, payload, updated_at)
             VALUES (?, ?, ?)
             ON CONFLICT(user_id) DO UPDATE SET
               payload = excluded.payload,
               updated_at = excluded.updated_at`
          ).run(authUser.id, JSON.stringify(st.mastery), now);
        }
        db.exec('COMMIT');
        return sendJson(req, res, 200, { ok: true, state: loadUserState(authUser.id) });
      } catch (err) {
        db.exec('ROLLBACK');
        throw err;
      }
    }

    return sendJson(req, res, 404, { error: 'Not found' });
  } catch (err) {
    if (err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE') {
      return sendJson(req, res, 413, { error: 'Request payload too large.' });
    }
    if (err instanceof Error && err.message === 'INVALID_JSON') {
      return sendJson(req, res, 400, { error: 'Malformed JSON body.' });
    }
    console.error('[FDE API Error]', err);
    return sendJson(req, res, 500, { error: 'Internal server error.' });
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`[FDE ASCENSION API] SQLite database ready at ${DB_PATH}`);
  console.log(`[FDE ASCENSION API] Listening on http://127.0.0.1:${PORT}`);
});
